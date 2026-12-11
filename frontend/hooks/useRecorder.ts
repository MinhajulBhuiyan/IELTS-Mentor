"use client";
import { useCallback, useEffect, useRef, useState } from "react";

type RecognitionResult = { isFinal: boolean; 0: { transcript: string } };
type RecognitionEvent = { resultIndex: number; results: ArrayLike<RecognitionResult> };
type Recognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: RecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type RecognitionCtor = new () => Recognition;

export type MicState = "unknown" | "granted" | "denied" | "unsupported";
export type RecordingResult = { blob: Blob | null; url: string | null; transcript: string; durationSec: number };

const BARS = 32;

export function useRecorder() {
  const [mic, setMic] = useState<MicState>("unknown");
  const [recording, setRecording] = useState(false);
  const [levels, setLevels] = useState<number[]>(() => new Array(BARS).fill(0));
  const [liveText, setLiveText] = useState("");
  const liveTextRef = useRef("");
  const [canTranscribe] = useState(() => typeof window !== "undefined" && !!((window as unknown as Record<string, unknown>).SpeechRecognition ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition));

  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const ctx = useRef<AudioContext | null>(null);
  const raf = useRef(0);
  const rec = useRef<Recognition | null>(null);
  const finalText = useRef("");
  const startedAt = useRef(0);
  const active = useRef(false);

  const cleanupAudio = useCallback(() => {
    cancelAnimationFrame(raf.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    void ctx.current?.close();
    ctx.current = null;
    setLevels(new Array(BARS).fill(0));
  }, []);

  useEffect(
    () => () => {
      active.current = false;
      rec.current?.stop();
      cleanupAudio();
    },
    [cleanupAudio],
  );

  /** Ask for microphone permission (also used by the mic check). */
  const requestMic = useCallback(async (): Promise<boolean> => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMic("unsupported");
      return false;
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      s.getTracks().forEach((t) => t.stop()); // permission check only
      setMic("granted");
      return true;
    } catch {
      setMic("denied");
      return false;
    }
  }, []);

  const start = useCallback(async (): Promise<boolean> => {
    if (active.current) return true;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = s;
      setMic("granted");
      chunks.current = [];
      finalText.current = "";
      liveTextRef.current = "";
      setLiveText("");
      const r = new MediaRecorder(s);
      r.ondataavailable = (e) => e.data.size > 0 && chunks.current.push(e.data);
      r.start();
      recorder.current = r;

      const ac = new AudioContext();
      ctx.current = ac;
      const analyser = ac.createAnalyser();
      analyser.fftSize = 256;
      ac.createMediaStreamSource(s).connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);
      let last = 0;
      const tick = (t: number) => {
        raf.current = requestAnimationFrame(tick);
        if (t - last < 60) return;
        last = t;
        analyser.getByteTimeDomainData(buf);
        let peak = 0;
        for (const v of buf) peak = Math.max(peak, Math.abs(v - 128));
        setLevels((prev) => [...prev.slice(1), Math.min(1, peak / 80)]);
      };
      raf.current = requestAnimationFrame(tick);

      const Ctor = ((window as unknown as Record<string, unknown>).SpeechRecognition ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition) as RecognitionCtor | undefined;
      if (Ctor) {
        const sr = new Ctor();
        sr.continuous = true;
        sr.interimResults = true;
        sr.lang = "en-GB";
        sr.onresult = (e) => {
          let interim = "";
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const res = e.results[i];
            if (res.isFinal) finalText.current += `${res[0].transcript} `;
            else interim += res[0].transcript;
          }
          liveTextRef.current = `${finalText.current}${interim}`.trim();
          setLiveText(liveTextRef.current);
        };
        sr.onend = () => {
          if (active.current) {
            try {
              sr.start(); // Chrome stops after pauses; keep listening while recording
            } catch {
              /* already started */
            }
          }
        };
        sr.onerror = () => {};
        rec.current = sr;
        try {
          sr.start();
        } catch {
          /* ignore */
        }
      }
      startedAt.current = Date.now();
      active.current = true;
      setRecording(true);
      return true;
    } catch {
      setMic("denied");
      return false;
    }
  }, []);

  const stop = useCallback((): Promise<RecordingResult> => {
    active.current = false;
    setRecording(false);
    const durationSec = Math.round((Date.now() - startedAt.current) / 1000);
    rec.current?.stop();
    rec.current = null;
    const r = recorder.current;
    return new Promise((resolve) => {
      const finish = () => {
        const blob = chunks.current.length ? new Blob(chunks.current, { type: r?.mimeType || "audio/webm" }) : null;
        cleanupAudio();
        resolve({ blob, url: blob ? URL.createObjectURL(blob) : null, transcript: finalText.current.trim() || liveTextRef.current, durationSec });
      };
      if (r && r.state !== "inactive") {
        r.onstop = finish;
        r.stop();
      } else finish();
    });
  }, [cleanupAudio]);

  return { mic, recording, levels, liveText, canTranscribe, requestMic, start, stop };
}
