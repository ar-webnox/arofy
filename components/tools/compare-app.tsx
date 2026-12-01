"use client";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { related } from "@/lib/custom-style";
import { PRESETS } from "@/lib/design-presets";
import { TEXT_STYLES } from "@/lib/style-utils";
import { applyStyle } from "@/lib/style-utils";
import { useCustomStyles } from "@/lib/store";
import { PresetCanvas, openInStudio } from "./preset-canvas";
import { A11yNote, CopyBtn, Field, TxtIO, area, btn, btnP, card, downloadText } from "./ui";

const chip = (on: boolean) => `min-h-9 rounded-full border px-3 text-sm transition ${on ? "border-fg bg-fg text-bg" : "border-line bg-surface text-muted hover:text-fg"}`;
export function CompareApp() {
  const custom = useCustomStyles(), all = useMemo(() => [...TEXT_STYLES, ...custom.styles], [custom.styles]);
  const [text, setText] = useState("Hello World"), dt = useDeferredValue(text), shown = dt || "Your text";
  const [sel, setSel] = useState(["bold", "bscript", "double", "fraktur", "bubble", "smallcaps"]), [pset, setPset] = useState(["elegant", "neon", "bold", "luxury"]), [pick, setPick] = useState(""), [msg, setMsg] = useState("");
  useEffect(() => { const q = new URLSearchParams(location.search).get("s"); if (q) setSel((p) => (p.includes(q) ? p : [q, ...p].slice(0, 12))); }, []);
  const toggle = (arr: string[], id: string, max: number, set: (a: string[]) => void) => { if (arr.includes(id)) set(arr.filter((x) => x !== id)); else if (arr.length >= max) setMsg(`You can compare up to ${max} at once. Remove one first.`); else { setMsg(""); set([...arr, id]); } };
  const cards = sel.map((id) => all.find((s) => s.id === id)).filter((s): s is NonNullable<typeof s> => !!s).map((s) => ({ s, out: applyStyle(s, shown) }));
  const docs = useMemo(() => PRESETS.filter((p) => pset.includes(p.id)).map((p) => { const d = p.doc(); d.layers[0] = { ...d.layers[0], text: dt || d.layers[0].text }; return { id: p.id, name: p.name, doc: d }; }), [pset, dt]);
  const picked = pick.startsWith("u:") ? cards.find((c) => `u:${c.s.id}` === pick) : undefined, pickedP = pick.startsWith("p:") ? docs.find((d) => `p:${d.id}` === pick) : undefined;
  const recs = useMemo(() => related(pick.startsWith("u:") ? pick.slice(2) : sel[0] ?? "bold", 8).filter((r) => !sel.includes(r.id)), [pick, sel]);
  const png = async (d: (typeof docs)[number]) => { try { const m = await import("@/lib/design-export"); const u = URL.createObjectURL(await m.exportPng(d.doc, null, 2, false)); m.download(u, `arofy-${d.id}.png`); setTimeout(() => URL.revokeObjectURL(u), 1500); } catch { setMsg("PNG export failed in this browser."); } };
  return (
    <div className="space-y-8">
      <div><Field label="One text to compare"><textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={500} className={area} /></Field><div className="mt-2"><TxtIO text={text} setText={setText} name="arofy-compare" /></div></div>
      <p role="status" className="min-h-5 text-sm text-muted">{msg}</p>
      {(picked || pickedP) && <section aria-labelledby="yp-h" className={`${card} border-accent ring-1 ring-accent`}><h2 id="yp-h" className="mb-2 text-xs font-medium uppercase tracking-wider text-accent">Your pick</h2>
        {picked && <><p className="whitespace-pre-wrap break-words text-2xl">{picked.out}</p><div className="mt-3 flex flex-wrap gap-2"><CopyBtn primary value={picked.out} label="Copy your pick" meta={{ sid: picked.s.id, name: picked.s.name, cat: picked.s.cat, input: dt }} /><button className={btn} onClick={() => setPick("")}>Clear pick</button></div></>}
        {pickedP && <><p className="font-medium">{pickedP.name} design</p><div className="mt-3 flex flex-wrap gap-2"><button className={btnP} onClick={() => openInStudio({ presetId: pickedP.id, text: dt })}>Open in Design Studio</button><button className={btn} onClick={() => png(pickedP)}>Download PNG</button><button className={btn} onClick={() => setPick("")}>Clear pick</button></div></>}</section>}
      <section aria-labelledby="cu-h" className="space-y-3"><h2 id="cu-h" className="font-display text-2xl font-semibold tracking-tight">Unicode styles</h2>
        <fieldset><legend className="mb-2 text-sm font-medium">Choose up to 12 styles ({sel.length} selected)</legend><div className="flex flex-wrap gap-2">{all.map((s) => <button key={s.id} type="button" aria-pressed={sel.includes(s.id)} onClick={() => toggle(sel, s.id, 12, setSel)} className={chip(sel.includes(s.id))}>{s.name}</button>)}</div></fieldset>
        <A11yNote />
        {cards.length ? <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{cards.map(({ s, out }) => (
          <li key={s.id} className={`${card} flex flex-col gap-3 ${pick === `u:${s.id}` ? "border-accent ring-1 ring-accent" : ""}`}><p className="text-xs font-medium uppercase tracking-wider text-muted">{s.name}</p><p className="min-h-12 flex-1 whitespace-pre-wrap break-words text-lg leading-snug">{out}</p>
            <div className="flex flex-wrap gap-2"><button className={btn} aria-pressed={pick === `u:${s.id}`} onClick={() => setPick(pick === `u:${s.id}` ? "" : `u:${s.id}`)}>{pick === `u:${s.id}` ? "✓ Preferred" : "Prefer this"}</button><CopyBtn value={out} aria={`Copy ${s.name}`} meta={{ sid: s.id, name: s.name, cat: s.cat, input: dt }} /></div></li>))}</ul>
          : <p className="rounded-xl border border-dashed border-line p-8 text-center text-muted">Select at least one style above to compare.</p>}
        {recs.length > 0 && <div><h3 className="mb-2 text-sm font-medium">Related styles you might like</h3><div className="flex flex-wrap gap-2">{recs.map((r) => <button key={r.id} className={`${btn} gap-2`} onClick={() => toggle(sel, r.id, 12, setSel)} aria-label={`Add ${r.name} to the comparison`}><span aria-hidden>+</span>{r.name}<span className="text-muted">{applyStyle(r, "Abc")}</span></button>)}</div></div>}</section>
      <section aria-labelledby="cp-h" className="space-y-3"><h2 id="cp-h" className="font-display text-2xl font-semibold tracking-tight">Visual typography presets</h2><p className="text-muted">The same text rendered in Design Studio presets. Real fonts, colors and effects, exported as images rather than text.</p>
        <fieldset><legend className="mb-2 text-sm font-medium">Choose up to 6 presets ({pset.length} selected)</legend><div className="flex flex-wrap gap-2">{PRESETS.map((p) => <button key={p.id} type="button" aria-pressed={pset.includes(p.id)} onClick={() => toggle(pset, p.id, 6, setPset)} className={chip(pset.includes(p.id))}>{p.name}</button>)}</div></fieldset>
        {docs.length ? <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{docs.map((d) => (
          <li key={d.id} className={`overflow-hidden rounded-xl border bg-surface ${pick === `p:${d.id}` ? "border-accent ring-1 ring-accent" : "border-line"}`}><div className="bg-sunk p-3"><PresetCanvas doc={d.doc} label={`${d.name} design preview`} /></div>
            <div className="flex flex-wrap items-center gap-2 p-3"><span className="mr-auto text-sm font-medium">{d.name}</span><button className={btn} aria-pressed={pick === `p:${d.id}`} onClick={() => setPick(pick === `p:${d.id}` ? "" : `p:${d.id}`)}>{pick === `p:${d.id}` ? "✓ Preferred" : "Prefer"}</button><button className={btn} onClick={() => openInStudio({ presetId: d.id, text: dt })}>Open in Studio</button><button className={btn} onClick={() => png(d)}>PNG</button></div></li>))}</ul>
          : <p className="rounded-xl border border-dashed border-line p-8 text-center text-muted">Select a preset above to preview it with your text.</p>}</section>
      <div className="flex flex-wrap gap-2"><button className={btn} disabled={!cards.length} onClick={() => downloadText("arofy-comparison.txt", cards.map((c) => `${c.s.name}\n${c.out}`).join("\n\n"))}>Export comparison as TXT</button></div>
    </div>
  );
}
