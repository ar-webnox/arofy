"use client";
import { useDeferredValue, useMemo, useState } from "react";
import { ART, ART_GROUPS, BANNER_CHARS, BANNER_UNSUPPORTED, customWrap } from "@/lib/textart";
import { CopyBtn, Field, area, btn, card, inp } from "./ui";

export function ArtTool() {
  const [text, setText] = useState(""), dt = useDeferredValue(text), shown = dt || "Hello", [group, setGroup] = useState("All"), [ch, setCh] = useState("█");
  const [w, setW] = useState({ l: "«", r: "»", rep: 2, above: "═", below: "═" });
  const items = useMemo(() => ART.filter((a) => group === "All" || a.group === group).map((a) => ({ ...a, out: a.fn(shown, ch) })), [group, shown, ch]);
  const custom = useMemo(() => customWrap(shown, w), [shown, w]), bad = BANNER_UNSUPPORTED(shown);
  return (
    <div className="space-y-5">
      <Field label="Your text"><textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={400} placeholder="Type a word or short line…" className={area} /></Field>
      <div className="flex flex-wrap items-end gap-3"><div role="group" aria-label="Art group" className="flex flex-wrap gap-2">{["All", ...ART_GROUPS].map((g) => <button key={g} aria-pressed={group === g} onClick={() => setGroup(g)} className={`min-h-10 rounded-full border px-4 text-sm ${group === g ? "border-fg bg-fg text-bg" : "border-line bg-surface text-muted hover:text-fg"}`}>{g}</button>)}</div>
        <Field label="Banner character"><select value={ch} onChange={(e) => setCh(e.target.value)} className={`${inp} w-24`}>{BANNER_CHARS.map((c) => <option key={c} value={c}>{c}</option>)}</select></Field></div>
      {bad.length > 0 && (group === "All" || group === "Banners") && <p role="status" className="text-sm text-muted">Banner letters cover A–Z, 0–9 and ! ? - . : #. Shown as “?” in the banner: {bad.join(" ")}</p>}
      <ul className="grid gap-3 md:grid-cols-2">{items.map((a) => (
        <li key={a.id} className={`${card} flex items-start gap-2`}><div className="min-w-0 flex-1"><p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted">{a.group} · {a.name}</p><pre className="overflow-x-auto font-mono text-sm leading-snug">{a.out}</pre></div><CopyBtn value={a.out} aria={`Copy ${a.name}`} meta={{ sid: `art-${a.id}`, name: a.name, cat: "art", input: dt }} /></li>))}</ul>
      <section aria-labelledby="cw-h" className={card}><h2 id="cw-h" className="mb-3 font-display text-xl font-semibold">Custom wrapper</h2>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5"><Field label="Left"><input value={w.l} onChange={(e) => setW({ ...w, l: e.target.value.slice(0, 10) })} className={inp} /></Field><Field label="Right"><input value={w.r} onChange={(e) => setW({ ...w, r: e.target.value.slice(0, 10) })} className={inp} /></Field>
          <Field label="Repeat"><input type="number" min={1} max={10} value={w.rep} onChange={(e) => setW({ ...w, rep: +e.target.value })} className={inp} /></Field><Field label="Line above"><input value={w.above} onChange={(e) => setW({ ...w, above: e.target.value.slice(0, 4) })} className={inp} /></Field><Field label="Line below"><input value={w.below} onChange={(e) => setW({ ...w, below: e.target.value.slice(0, 4) })} className={inp} /></Field></div>
        <pre className="mt-3 overflow-x-auto rounded-lg bg-sunk/50 p-3 font-mono text-sm">{custom}</pre><div className="mt-3 flex gap-2"><CopyBtn primary value={custom} meta={{ sid: "art-custom", name: "Custom wrapper", cat: "art", input: dt }} /><button className={btn} onClick={() => setW({ l: "", r: "", rep: 1, above: "", below: "" })}>Clear wrapper</button></div></section>
    </div>
  );
}
