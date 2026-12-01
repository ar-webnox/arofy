"use client";
import { useMemo, useRef, useState } from "react";
import { searchSymbols } from "@/lib/symbols";
import { CopyBtn, area, btn, card, inp } from "./ui";

export function SymbolsTool() {
  const [q, setQ] = useState(""), [text, setText] = useState(""), ta = useRef<HTMLTextAreaElement>(null), groups = useMemo(() => searchSymbols(q), [q]);
  const insert = (s: string) => { const el = ta.current, a = el?.selectionStart ?? text.length, b = el?.selectionEnd ?? text.length; setText(text.slice(0, a) + s + text.slice(b)); requestAnimationFrame(() => { el?.focus({ preventScroll: true }); el?.setSelectionRange(a + s.length, a + s.length); }); };
  return (
    <div className="space-y-5">
      <div className={card}><label htmlFor="sy-t" className="mb-1 block text-sm font-medium">Your line (click symbols to add them)</label><textarea id="sy-t" ref={ta} value={text} onChange={(e) => setText(e.target.value)} rows={2} className={area} placeholder="Build a bio, caption or name here…" />
        <div className="mt-3 flex flex-wrap gap-2"><CopyBtn primary value={text} label="Copy line" meta={{ sid: "symbols-line", name: "Symbol line", cat: "tool", input: "" }} /><button className={btn} disabled={!text} onClick={() => setText("")}>Clear</button><span role="status" className="self-center text-xs text-muted">{[...text].length} characters</span></div></div>
      <label className="block text-sm"><span className="mb-1 block font-medium">Search symbols</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="heart, arrow, math, bio…" className={inp} /></label>
      {groups.length ? groups.map((g) => (
        <section key={g.id} aria-label={g.name}><h2 className="mb-2 text-sm font-semibold">{g.name}</h2>
          <div className="flex flex-wrap gap-2">{g.items.map((s) => <span key={s} className="inline-flex"><button onClick={() => insert(s)} aria-label={`Add ${s}`} className="min-h-11 min-w-11 max-w-full rounded-l-lg border border-line bg-surface px-3 text-lg transition hover:border-accent hover:bg-sunk">{s}</button><CopyBtn value={s} label="" aria={`Copy ${s}`} meta={{ sid: "symbol", name: `Symbol ${s}`, cat: "tool", input: "" }} /></span>)}</div></section>
      )) : <p className="rounded-xl border border-dashed border-line p-8 text-center text-muted">No symbols match “{q}”. Try “star”, “arrow” or “money”.</p>}
    </div>
  );
}
