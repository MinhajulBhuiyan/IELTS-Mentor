"use client";
import { useRef } from "react";
import { Eraser, Highlighter, Minus, NotebookPen, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Passage } from "@/lib/content/reading";

export type Highlight = { para: string; start: number; end: number };

function segments(text: string, hls: Highlight[]) {
  const mask = new Array<boolean>(text.length).fill(false);
  hls.forEach((h) => {
    for (let i = h.start; i < h.end && i < text.length; i++) mask[i] = true;
  });
  const out: { text: string; on: boolean; start: number }[] = [];
  let i = 0;
  while (i < text.length) {
    let j = i;
    while (j < text.length && mask[j] === mask[i]) j++;
    out.push({ text: text.slice(i, j), on: mask[i], start: i });
    i = j;
  }
  return out;
}

/** Text offset of a DOM point inside a paragraph element. */
function offsetIn(el: Element, node: Node, offset: number): number {
  const r = document.createRange();
  r.selectNodeContents(el);
  r.setEnd(node, offset);
  return r.toString().length;
}

export function ReadingPassage({
  passage,
  highlights,
  onHighlights,
  fontSize,
  onFontSize,
  onAddToNotes,
  onToggleNotes,
  notesOpen,
}: {
  passage: Passage;
  highlights: Highlight[];
  onHighlights: (h: Highlight[]) => void;
  fontSize: number;
  onFontSize: (n: number) => void;
  onAddToNotes: (quote: string) => void;
  onToggleNotes: () => void;
  notesOpen: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);

  function currentSelection() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
    const range = sel.getRangeAt(0);
    const startEl = (range.startContainer.parentElement ?? null)?.closest("[data-para]");
    const endEl = (range.endContainer.parentElement ?? null)?.closest("[data-para]");
    if (!startEl || startEl !== endEl || !root.current?.contains(startEl)) return null;
    const para = startEl.getAttribute("data-para")!;
    return { para, start: offsetIn(startEl, range.startContainer, range.startOffset), end: offsetIn(startEl, range.endContainer, range.endOffset), text: sel.toString() };
  }

  function highlight() {
    const s = currentSelection();
    if (!s) return;
    onHighlights([...highlights, { para: s.para, start: s.start, end: s.end }]);
    window.getSelection()?.removeAllRanges();
  }

  function addNote() {
    const s = currentSelection();
    if (s) onAddToNotes(s.text.trim());
  }

  const keep = (e: React.MouseEvent) => e.preventDefault(); // keep the text selection when pressing toolbar buttons

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-4 py-2" role="toolbar" aria-label="Passage tools">
        <Button size="sm" variant="secondary" onMouseDown={keep} onClick={highlight}>
          <Highlighter className="h-4 w-4" /> Highlight
        </Button>
        <Button size="sm" variant="secondary" onMouseDown={keep} onClick={addNote}>
          <NotebookPen className="h-4 w-4" /> Add to notes
        </Button>
        <Button size="sm" variant="ghost" onClick={() => onHighlights([])} disabled={highlights.length === 0}>
          <Eraser className="h-4 w-4" /> Clear highlights
        </Button>
        <Button size="sm" variant={notesOpen ? "primary" : "ghost"} onClick={onToggleNotes} aria-pressed={notesOpen}>
          Notes
        </Button>
        <div className="ml-auto flex items-center gap-1" aria-label="Text size">
          <Button size="sm" variant="ghost" aria-label="Smaller text" onClick={() => onFontSize(Math.max(13, fontSize - 1))}>
            <Minus className="h-4 w-4" />
          </Button>
          <span className="w-8 text-center text-xs tabular-nums text-muted">{fontSize}px</span>
          <Button size="sm" variant="ghost" aria-label="Larger text" onClick={() => onFontSize(Math.min(24, fontSize + 1))}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <p className="px-4 pt-1.5 text-xs text-muted">Select text, then press Highlight. Click a highlight to remove it.</p>
      <div ref={root} className="flex-1 overflow-y-auto px-4 pb-8 pt-2" style={{ fontSize }}>
        <h2 className="mb-1 text-xl font-semibold">{passage.title}</h2>
        <p className="mb-4 text-sm italic text-muted">{passage.intro}</p>
        {passage.paragraphs.map((p) => {
          const mine = highlights.filter((h) => h.para === p.label);
          return (
            <div key={p.label} className="mb-4 flex gap-3 leading-relaxed">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 select-none items-center justify-center rounded bg-surface-2 text-xs font-bold">{p.label}</span>
              <p data-para={p.label}>
                {segments(p.text, mine).map((seg) =>
                  seg.on ? (
                    <mark
                      key={seg.start}
                      className="hl"
                      title="Click to remove highlight"
                      onClick={() => onHighlights(highlights.filter((h) => !(h.para === p.label && h.start < seg.start + seg.text.length && h.end > seg.start)))}
                    >
                      {seg.text}
                    </mark>
                  ) : (
                    <span key={seg.start}>{seg.text}</span>
                  ),
                )}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
