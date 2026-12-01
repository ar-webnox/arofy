"use client";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { applyCustom, randomStyle, related, type CustomStyle } from "@/lib/custom-style";
import { applyStyle, catName, styleById } from "@/lib/style-utils";
import { KEYS, recentCats, recentStyles, useCustomStyles, useStore, type Activity } from "@/lib/store";
import { A11yNote, CopyBtn, Field, btn, btnP, card, area } from "./ui";

export function DiscoverApp() {
  const [text, setText] = useState("Your text"), dt = useDeferredValue(text), shown = dt || "Your text", [sugs, setSugs] = useState<CustomStyle[]>([]), [msg, setMsg] = useState("");
  const custom = useCustomStyles(), [log] = useStore<Activity[]>(KEYS.activity, []);
  const shuffle = () => setSugs(Array.from({ length: 9 }, () => randomStyle()));
  useEffect(shuffle, []);
  const one = (i: number) => setSugs((p) => p.map((s, j) => (j === i ? randomStyle() : s)));
  const last = recentStyles(log, 1)[0], rel = useMemo(() => (last ? related(last.sid, 6) : []), [last]), cats = recentCats(log);
  const seed = (cs: CustomStyle) => { try { sessionStorage.setItem("arofy-builder-seed", JSON.stringify(cs)); } catch {} location.assign("/style-builder"); };
  return (
    <div className="space-y-8">
      <Field label="Your text"><textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={500} className={area} /></Field>
      <div className="flex flex-wrap items-center gap-3"><button onClick={shuffle} className={btnP}><RefreshCw size={14} />Shuffle all</button><p role="status" className="text-sm text-muted">{msg || "Each suggestion is a random combination of alphabet, decoration and wrapper."}</p></div>
      <A11yNote />
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{sugs.map((cs, i) => { const out = applyCustom(cs, shown); return (
        <li key={cs.id} className={`${card} flex flex-col gap-3 ${i === 0 ? "md:col-span-2 xl:col-span-3" : ""}`}>
          <p className="text-xs font-medium uppercase tracking-wider text-muted">{i === 0 ? "Surprise pick · " : ""}{cs.name}</p><p className={`flex-1 whitespace-pre-wrap break-words leading-snug ${i === 0 ? "text-3xl" : "text-lg"}`}>{out}</p>
          <div className="flex flex-wrap gap-2"><CopyBtn primary={i === 0} value={out} aria={`Copy ${cs.name}`} meta={{ sid: `random:${cs.name}`, name: cs.name, cat: styleById(cs.base)?.cat ?? "fancy", input: dt }} />
            <button className={btn} onClick={() => { custom.add({ ...cs, name: cs.name.slice(0, 40) }); setMsg(`Saved “${cs.name.slice(0, 40)}” to your styles.`); }}>Save style</button><button className={btn} onClick={() => seed(cs)}>Edit in builder</button><button className={btn} onClick={() => one(i)} aria-label={`Replace ${cs.name} with another random style`}>Shuffle</button></div></li>); })}</ul>
      <section aria-labelledby="rc-h" className="space-y-3"><h2 id="rc-h" className="font-display text-2xl font-semibold tracking-tight">Recommended for you</h2>
        {last ? <><p className="text-muted">Related to your recently used <strong className="text-fg">{last.name}</strong>:</p><ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{rel.map((s) => { const out = applyStyle(s, shown); return <li key={s.id} className={`${card} flex items-start gap-2`}><div className="min-w-0 flex-1"><p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted">{s.name}</p><p className="whitespace-pre-wrap break-words text-lg">{out}</p></div><CopyBtn value={out} aria={`Copy ${s.name}`} meta={{ sid: s.id, name: s.name, cat: s.cat, input: dt }} /></li>; })}</ul></>
          : <p className="rounded-xl border border-dashed border-line p-6 text-muted">Copy a few styles anywhere on AROFY and personalized recommendations appear here. Your history stays in this browser (see My Workspace).</p>}
        {cats.length > 0 && <div><h3 className="mb-2 text-sm font-medium">Recently used categories</h3><div className="flex flex-wrap gap-2">{cats.map((c) => <a key={c} href={`/#cat-${c}`} className={btn}>{catName(c)}</a>)}</div></div>}</section>
    </div>
  );
}
