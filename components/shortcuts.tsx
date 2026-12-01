"use client";
import { useEffect, useRef, useState } from "react";

const GO: Record<string, [string, string]> = { h: ["/", "Home"], t: ["/text-tools", "Text Tools"], s: ["/social-creator", "Social Creator"], u: ["/username-generator", "Username Generator"], a: ["/batch-styler", "Batch Styler"], d: ["/design-studio", "Design Studio"], b: ["/style-builder", "Style Builder"], c: ["/compare", "Compare Styles"], r: ["/discover", "Discover (random styles)"], w: ["/workspace", "My Workspace"] };
const STUDIO: [string, string][] = [["Ctrl/⌘ Z / Shift Z", "Undo / redo"], ["Ctrl/⌘ D", "Duplicate layer"], ["Delete", "Delete layer"], ["Arrows", "Nudge (Shift = 10 px)"], ["[  ]", "Send back / forward"], ["T", "Add text"]];
/** Site-wide keyboard shortcuts: “?” opens help, “g” then a letter navigates, Ctrl/⌘+K searches. */
export function GlobalShortcuts() {
  const dlg = useRef<HTMLDialogElement>(null), [open, setOpen] = useState(false);
  useEffect(() => {
    let armed = 0;
    const show = () => setOpen(true);
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement; if (e.ctrlKey || e.metaKey || e.altKey || t.matches?.("input,textarea,select,[contenteditable]") || dlg.current?.open) return;
      if (Date.now() < armed && GO[e.key.toLowerCase()]) { e.preventDefault(); armed = 0; location.assign(GO[e.key.toLowerCase()][0]); return; }
      if (e.key === "g") armed = Date.now() + 1200; else if (e.key === "?") { e.preventDefault(); show(); }
    };
    addEventListener("keydown", k); addEventListener("arofy-shortcuts", show);
    return () => { removeEventListener("keydown", k); removeEventListener("arofy-shortcuts", show); };
  }, []);
  useEffect(() => { const d = dlg.current!; if (open && !d.open) d.showModal(); else if (!open && d.open) d.close(); }, [open]);
  const row = (k: string, v: string) => <div key={k} className="contents"><dt className="font-mono text-fg">{k}</dt><dd>{v}</dd></div>;
  return (
    <dialog ref={dlg} onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }} aria-labelledby="sc-h" className="mx-auto mb-auto mt-[8vh] max-h-[84vh] w-[min(34rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-line bg-surface p-6 text-fg shadow-2xl backdrop:bg-black/40">
      <div className="flex items-center justify-between"><h2 id="sc-h" className="font-display text-2xl font-semibold">Keyboard shortcuts</h2><button onClick={() => setOpen(false)} className="min-h-10 rounded-lg border border-line px-3 text-sm hover:bg-sunk">Close</button></div>
      <p className="mt-1 text-sm text-muted">Shortcuts are ignored while you are typing in a field.</p>
      <h3 className="mb-2 mt-4 text-sm font-semibold">Anywhere</h3><dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-sm text-muted">{row("Ctrl/⌘ K  or  /", "Search")}{row("?", "Shortcuts help")}</dl>
      <h3 className="mb-2 mt-4 text-sm font-semibold">Go to (press g, then…)</h3><dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-sm text-muted">{Object.entries(GO).map(([k, [, n]]) => row(`g ${k}`, n))}</dl>
      <h3 className="mb-2 mt-4 text-sm font-semibold">Design Studio</h3><dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-sm text-muted">{STUDIO.map(([k, v]) => row(k, v))}</dl>
    </dialog>
  );
}
