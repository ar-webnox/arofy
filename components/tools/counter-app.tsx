"use client";
import { useDeferredValue, useMemo, useState } from "react";
import { fmtTime, paragraphs, sentences, words } from "@/lib/text-tools";
import { TxtIO, area, card } from "./ui";

const STOP = new Set("the and for with that this are was were you your have has had not but from they their there which would about into than then them these those what when where will can all any one our out his her its also just more some such only over very been being does did how who why".split(" "));
const LIMITS: [string, number][] = [["X (Twitter) post", 280], ["Instagram bio", 150], ["Meta description (typical)", 160], ["SEO title (typical)", 60], ["Single SMS (GSM)", 160]];
const n = (x: number) => x.toLocaleString("en-US");
function analyze(t: string) {
  const ws = t.match(/[\p{L}\p{N}'’-]+/gu) ?? [], lower = ws.map((w) => w.toLowerCase()), freq = new Map<string, number>();
  for (const w of lower) if ([...w].length >= 3 && !STOP.has(w)) freq.set(w, (freq.get(w) ?? 0) + 1);
  const wc = words(t), letters = ws.join("").length;
  return { wc, chars: [...t].length, noSpace: [...t.replace(/\s/g, "")].length, sent: sentences(t), para: paragraphs(t), lines: t.split(/\r?\n/).filter((l) => l.trim()).length, read: fmtTime(Math.ceil((wc / 238) * 60)), speak: fmtTime(Math.ceil((wc / 130) * 60)), avg: ws.length ? (letters / ws.length).toFixed(1) : "0", longest: ws.reduce((a, w) => ([...w].length > [...a].length ? w : a), ""), unique: new Set(lower).size, top: [...freq].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 10) };
}
export function CounterApp() {
  const [text, setText] = useState(""), dt = useDeferredValue(text), s = useMemo(() => analyze(dt), [dt]);
  const tile = (v: string, l: string) => <div className={card}><p className="font-display text-3xl font-semibold tabular-nums">{v}</p><p className="text-sm text-muted">{l}</p></div>;
  return (
    <div className="space-y-6">
      <div><label htmlFor="ct-in" className="mb-1 block text-sm font-medium">Your text</label><textarea id="ct-in" value={text} onChange={(e) => setText(e.target.value)} rows={8} spellCheck={false} placeholder="Type or paste text. Everything is counted live in your browser." className={area} />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2"><TxtIO text={text} setText={setText} name="arofy-text" /><button className="min-h-10 rounded-lg border border-line px-3 text-sm hover:bg-sunk" onClick={() => setText("")} disabled={!text}>Clear</button></div></div>
      <section aria-label="Statistics" role="region"><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{tile(n(s.wc), "words")}{tile(n(s.chars), "characters")}{tile(n(s.noSpace), "without spaces")}{tile(n(s.sent), "sentences")}{tile(n(s.para), "paragraphs")}{tile(n(s.lines), "non-empty lines")}{tile(s.read, "reading time")}{tile(s.speak, "speaking time")}</div>
        <p className="mt-3 text-sm text-muted">Average word length {s.avg} letters · longest word “{s.longest || "–"}” · {n(s.unique)} unique words</p></section>
      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="kw-h" className={card}><h2 id="kw-h" className="mb-2 font-semibold">Top keywords</h2>
          {s.top.length ? <table className="w-full text-sm"><thead><tr className="text-left text-muted"><th className="py-1 font-medium">Word</th><th className="py-1 font-medium">Count</th><th className="py-1 font-medium">Density</th></tr></thead><tbody>{s.top.map(([w, c]) => <tr key={w} className="border-t border-line"><td className="py-1.5">{w}</td><td className="tabular-nums">{c}</td><td className="tabular-nums">{((c / Math.max(1, s.wc)) * 100).toFixed(1)}%</td></tr>)}</tbody></table> : <p className="text-sm text-muted">Keywords appear once you type a few words. Common short words are ignored.</p>}</section>
        <section aria-labelledby="lm-h" className={card}><h2 id="lm-h" className="mb-2 font-semibold">Platform limits</h2><ul className="space-y-3">{LIMITS.map(([name, lim]) => { const over = s.chars - lim; return (
          <li key={name}><div className="flex justify-between text-sm"><span>{name}</span><span className={over > 0 ? "font-medium text-red-600 dark:text-red-400" : "text-muted"}>{n(s.chars)} / {n(lim)}{over > 0 ? ` · ${n(over)} over` : ""}</span></div><div className="mt-1 h-1.5 overflow-hidden rounded-full bg-sunk" aria-hidden><div className={`h-full ${over > 0 ? "bg-red-600" : "bg-accent"}`} style={{ width: `${Math.min(100, (s.chars / lim) * 100)}%` }} /></div></li>); })}</ul><p className="mt-3 text-xs text-muted">Typical limits at the time of writing; platforms can change them and some count characters differently.</p></section>
      </div>
    </div>
  );
}
