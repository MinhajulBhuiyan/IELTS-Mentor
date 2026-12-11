"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Card";

type Status = "idle" | "playing" | "paused" | "ended";

const hasSpeech = () => typeof window !== "undefined" && "speechSynthesis" in window;
const spoken = (line: string) => line.replace(/^[A-Z][A-Za-z ]{1,20}:\s*/, "");

/**
 * Plays a recording. With `src` it uses a real audio file. Without one it reads the script aloud with the
 * browser's text-to-speech so the exam flow can be tested end to end (clearly shown as demo audio).
 * `strict` = exam conditions: no pause, no replay, no seeking.
 */
export function AudioPlayer({
  src,
  script,
  strict,
  alreadyPlayed,
  onStart,
  label,
}: {
  src?: string;
  script: string[];
  strict: boolean;
  alreadyPlayed: boolean;
  onStart: () => void;
  label: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [seg, setSeg] = useState(0);
  const [fileProgress, setFileProgress] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const audioRef = useRef<HTMLAudioElement>(null);
  const volumeRef = useRef(0.9);
  const token = useRef(0);
  const lines = script.map(spoken);

  const stopAll = useCallback(() => {
    token.current++;
    if (hasSpeech()) window.speechSynthesis.cancel();
    audioRef.current?.pause();
  }, []);
  useEffect(() => stopAll, [stopAll]);

  function speakFrom(i: number, my: number) {
    if (my !== token.current) return;
    if (i >= lines.length) {
      setStatus("ended");
      return;
    }
    setSeg(i);
    const u = new SpeechSynthesisUtterance(lines[i]);
    u.lang = "en-GB";
    u.rate = 0.95;
    u.volume = volumeRef.current;
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith("en-GB")) ?? window.speechSynthesis.getVoices().find((v) => v.lang.startsWith("en"));
    if (voice) u.voice = voice;
    u.onend = () => speakFrom(i + 1, my);
    u.onerror = () => speakFrom(i + 1, my);
    window.speechSynthesis.speak(u);
  }

  function start() {
    if (alreadyPlayed && strict) return;
    onStart();
    stopAll();
    setStatus("playing");
    if (src) {
      const a = audioRef.current;
      if (a) {
        a.currentTime = 0;
        a.volume = volumeRef.current;
        void a.play();
      }
    } else {
      speakFrom(0, token.current);
    }
  }

  function togglePause() {
    if (strict) return;
    if (status === "playing") {
      if (src) audioRef.current?.pause();
      else window.speechSynthesis.pause();
      setStatus("paused");
    } else if (status === "paused") {
      if (src) void audioRef.current?.play();
      else window.speechSynthesis.resume();
      setStatus("playing");
    }
  }

  function changeVolume(v: number) {
    setVolume(v);
    volumeRef.current = v;
    if (audioRef.current) audioRef.current.volume = v; // for speech, applies from the next sentence
  }

  const supported = !!src || hasSpeech();
  const locked = strict && alreadyPlayed && status !== "playing";
  const pct = src ? fileProgress * 100 : status === "ended" ? 100 : (seg / Math.max(1, lines.length)) * 100;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {src && (
        <audio
          ref={audioRef}
          src={src}
          onTimeUpdate={(e) => setFileProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
          onEnded={() => setStatus("ended")}
        />
      )}
      {status === "idle" || status === "ended" ? (
        <Button size="sm" onClick={start} disabled={!supported || locked} aria-label={`Play recording: ${label}`}>
          {status === "ended" ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {status === "ended" ? "Replay" : "Play"} {label}
        </Button>
      ) : (
        <Button size="sm" variant="secondary" onClick={togglePause} disabled={strict} aria-label={status === "playing" ? "Pause" : "Resume"}>
          {status === "playing" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {strict ? "Playing…" : status === "playing" ? "Pause" : "Resume"}
        </Button>
      )}
      <div className="min-w-32 flex-1">
        <Progress value={pct} label="Audio progress" />
      </div>
      <label className="flex items-center gap-1.5 text-xs text-muted">
        <Volume2 className="h-4 w-4" />
        <span className="sr-only">Volume</span>
        <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => changeVolume(Number(e.target.value))} className="w-24 accent-[var(--primary)]" />
      </label>
      {!supported && <span className="text-xs text-danger">Audio is not supported in this browser.</span>}
      {locked && <span className="text-xs text-muted">Played once. Recordings cannot be replayed in exam mode.</span>}
    </div>
  );
}
