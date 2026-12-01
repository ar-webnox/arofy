"use client";
import { useDeferredValue, useMemo, useState } from "react";
import { applyCustom, newStyle, type CustomStyle } from "@/lib/custom-style";
import { TEXT_STYLES, applyStyle } from "@/lib/style-utils";
import { A11yNote, CopyBtn, TxtIO, area, card } from "./ui";

const VARIANTS: [string, Partial<CustomStyle>][] = [["Sparkles", { wrapL: "✧ ", wrapR: " ✧" }], ["Underlined", { deco: "under" }], ["Brackets", { wrapL: "【", wrapR: "】" }], ["Hearts", { wrapL: "♡ ", wrapR: " ♡" }], ["Spaced", { spacing: "thin" }]];
/** Category generator: each base alphabet plus decorated variations produced by the same engine as the Style Builder. */
export function StylesTool({ cats, limit, limitLabel }: { cats: string[]; limit?: number; limitLabel?: string }) {
  const [text, setText] = useState(""), dt = useDeferredValue(text), shown = dt || "Your text here";
  const items = useMemo(() => TEXT_STYLES.filter((s) => cats.includes(s.cat)).flatMap((s, i) => [{ id: s.id, name: s.name, cat: s.cat, out: applyStyle(s, shown) }, ...(i < 4 ? VARIANTS : []).map(([v, o]) => ({ id: `${s.id}+${v}`, name: `${s.name} · ${v}`, cat: s.cat, out: applyCustom(newStyle({ base: s.id, ...o }), shown) }))]), [cats, shown]);
  return (
    <div className="space-y-4">
      <div><label htmlFor="st-in" className="mb-1 block text-sm font-medium">Your text</label><textarea id="st-in" value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={5000} placeholder="Type or paste your text…" className={area} /><div className="mt-2 flex flex-wrap items-center justify-between gap-2"><TxtIO text={text} setText={setText} /><span className="text-xs text-muted">{limitLabel ?? ""}</span></div></div>
      <A11yNote />
      <ul className="grid gap-3 md:grid-cols-2">{items.map((it) => { const len = [...it.out].length, over = limit ? len > limit : false; return (
        <li key={it.id} className={`${card} flex items-start gap-2`}><div className="min-w-0 flex-1"><p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted">{it.name}{over && <span className="ml-2 normal-case tracking-normal text-red-600 dark:text-red-400">{len - (limit ?? 0)} over the limit</span>}</p><p className={`whitespace-pre-wrap break-words text-lg leading-snug ${dt ? "" : "text-muted"}`}>{it.out}</p></div>
          <CopyBtn value={it.out} aria={`Copy ${it.name}`} meta={{ sid: it.id.split("+")[0], name: it.name, cat: it.cat, input: dt }} /></li>); })}</ul>
    </div>
  );
}
