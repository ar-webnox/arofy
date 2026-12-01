"use client";
import { useDeferredValue, useEffect, useMemo, useState, type CSSProperties } from "react";
import { FONTS } from "@/lib/design";
import { WRAPS, applyCustom, compat, describe, exportStyles, newStyle, parseStyles, rid, sanitizeStyle, type CTypo, type CustomStyle } from "@/lib/custom-style";
import { TEXT_STYLES } from "@/lib/style-utils";
import { useCustomStyles } from "@/lib/store";
import { A11yNote, ConfirmBtn, CopyBtn, Field, FileBtn, Toggle, area, btn, btnP, card, downloadText, inp } from "./ui";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const Sel = <T extends string>({ label, v, on, opts }: { label: string; v: T; on: (v: T) => void; opts: [T, string][] }) => <Field label={label}><select value={v} onChange={(e) => on(e.target.value as T)} className={inp}>{opts.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></Field>;

export function BuilderApp() {
  const custom = useCustomStyles(), [d, setD] = useState<CustomStyle>(() => newStyle()), [editing, setEditing] = useState<string | null>(null), [text, setText] = useState("Your text here"), dt = useDeferredValue(text), [msg, setMsg] = useState("");
  useEffect(() => { try { const s = sessionStorage.getItem("arofy-builder-seed"); if (s) { sessionStorage.removeItem("arofy-builder-seed"); const c = sanitizeStyle(JSON.parse(s)); if (c) { setD(c); setMsg("Loaded a style from Discover. Save it to keep it."); } } } catch {} }, []);
  const set = <K extends keyof CustomStyle>(k: K, v: CustomStyle[K]) => setD((p) => ({ ...p, [k]: v }));
  const setT = <K extends keyof CTypo>(k: K, v: CTypo[K]) => setD((p) => ({ ...p, typo: { ...p.typo, [k]: v } }));
  const out = useMemo(() => applyCustom(d, dt || "Your text here"), [d, dt]), warns = useMemo(() => compat(d), [d]);
  const t = d.typo, f = FONTS.find((x) => x.id === t.font) ?? FONTS[0];
  const css: CSSProperties = { fontFamily: f.css, fontSize: t.size, fontWeight: t.weight, fontStyle: t.italic ? "italic" : "normal", letterSpacing: t.ls, lineHeight: 1.25, whiteSpace: "pre-wrap", overflowWrap: "anywhere", ...(t.gradient ? { backgroundImage: `linear-gradient(135deg,${t.g1},${t.g2})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent" } : { color: t.color }) };
  const html = `<span style="font-family:${f.svg};font-size:${t.size}px;font-weight:${t.weight};font-style:${t.italic ? "italic" : "normal"};letter-spacing:${t.ls}px;${t.gradient ? `background-image:linear-gradient(135deg,${t.g1},${t.g2});-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent` : `color:${t.color}`}">${esc(out).replace(/\n/g, "<br>")}</span>`;
  const name = d.name.trim() || "Untitled style";
  const save = (asNew: boolean) => { if (editing && !asNew) { custom.update({ ...d, name, id: editing }); setMsg(`Updated “${name}”.`); } else { const id = rid(); custom.add({ ...d, name, id }); setEditing(id); setMsg(`Saved “${name}”. It is now available in Compare, Batch Styler, Social Creator and Username Generator.`); } };
  const openStudio = () => { try { sessionStorage.setItem("arofy-open", JSON.stringify({ layer: { text: out, font: t.font, size: Math.min(300, t.size * 3), weight: t.weight, italic: t.italic, ls: t.ls, fill: { type: t.gradient ? "linear" : "solid", stops: t.gradient ? [t.g1, t.g2] : [t.color, t.color], angle: 135 } } })); } catch {} location.assign("/design-studio"); };
  const bases: [string, string][] = [["none", "None (plain letters)"], ...TEXT_STYLES.map((s): [string, string] => [s.id, s.name])];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
      <form onSubmit={(e) => e.preventDefault()} className="space-y-4 rounded-xl border border-line bg-surface p-4 lg:self-start" aria-label="Style settings">
        <Field label="Style name"><input value={d.name} maxLength={40} onChange={(e) => set("name", e.target.value)} className={inp} /></Field>
        <fieldset className="space-y-3"><legend className="mb-1 text-xs font-medium uppercase tracking-wider text-muted">Unicode transformation</legend>
          <Sel label="Base alphabet" v={d.base} on={(v) => set("base", v)} opts={bases} /><Sel label="Combine with a second style" v={d.then} on={(v) => set("then", v)} opts={bases} />
          <Sel label="Letter case" v={d.caseMode} on={(v) => set("caseMode", v)} opts={[["none", "As typed"], ["upper", "UPPERCASE"], ["lower", "lowercase"], ["alt", "aLtErNaTiNg"]]} />
          <Sel label="Decoration (combining mark)" v={d.deco} on={(v) => set("deco", v)} opts={[["none", "None"], ["under", "Underline"], ["dunder", "Double underline"], ["strike", "Strikethrough"], ["slash", "Slash through"], ["over", "Overline"]]} />
          <Sel label="Letter spacing" v={d.spacing} on={(v) => set("spacing", v)} opts={[["none", "Normal"], ["space", "Space between letters"], ["thin", "Thin space"], ["dot", "Dot between letters"]]} /></fieldset>
        <fieldset className="space-y-3"><legend className="mb-1 text-xs font-medium uppercase tracking-wider text-muted">Wrappers</legend>
          <div className="grid grid-cols-2 gap-2"><Field label="Around each letter (left)"><input value={d.letterL} maxLength={6} onChange={(e) => set("letterL", e.target.value)} className={inp} /></Field><Field label="Around each letter (right)"><input value={d.letterR} maxLength={6} onChange={(e) => set("letterR", e.target.value)} className={inp} /></Field>
            <Field label="Around text (left)"><input value={d.wrapL} maxLength={12} onChange={(e) => set("wrapL", e.target.value)} className={inp} /></Field><Field label="Around text (right)"><input value={d.wrapR} maxLength={12} onChange={(e) => set("wrapR", e.target.value)} className={inp} /></Field></div>
          <div className="flex flex-wrap gap-1.5">{WRAPS.map(([l, r]) => <button type="button" key={l + r} onClick={() => setD((p) => ({ ...p, wrapL: l, wrapR: r }))} className="min-h-9 rounded-lg border border-line px-2.5 text-sm hover:bg-sunk">{l || r ? `${l.trim()} ${r.trim()}` : "none"}</button>)}</div></fieldset>
        <fieldset className="space-y-3"><legend className="mb-1 text-xs font-medium uppercase tracking-wider text-muted">Typography (preview, Design Studio &amp; HTML)</legend>
          <Sel label="Font" v={t.font} on={(v) => setT("font", v)} opts={FONTS.map((x): [string, string] => [x.id, x.label])} />
          <div className="grid grid-cols-2 gap-2"><Sel label="Weight" v={String(t.weight)} on={(v) => setT("weight", +v)} opts={[100, 200, 300, 400, 500, 600, 700, 800, 900].map((w): [string, string] => [String(w), String(w)])} /><Toggle label="Italic" v={t.italic} on={(b) => setT("italic", b)} /></div>
          <Field label={`Size ${t.size}px`}><input type="range" min={12} max={120} value={t.size} onChange={(e) => setT("size", +e.target.value)} className="h-8 w-full accent-[var(--accent)]" /></Field>
          <Field label={`Letter spacing ${t.ls}px`}><input type="range" min={-5} max={30} step={0.5} value={t.ls} onChange={(e) => setT("ls", +e.target.value)} className="h-8 w-full accent-[var(--accent)]" /></Field>
          <div className="flex items-center gap-3"><label className="flex items-center gap-2 text-sm">Color<input type="color" value={t.color} onChange={(e) => setT("color", e.target.value)} className="h-10 w-12 rounded-lg border border-line bg-transparent" /></label><Toggle label="Gradient" v={t.gradient} on={(b) => setT("gradient", b)} />
            {t.gradient && <><input aria-label="Gradient start" type="color" value={t.g1} onChange={(e) => setT("g1", e.target.value)} className="h-10 w-12 rounded-lg border border-line bg-transparent" /><input aria-label="Gradient end" type="color" value={t.g2} onChange={(e) => setT("g2", e.target.value)} className="h-10 w-12 rounded-lg border border-line bg-transparent" /></>}</div></fieldset>
      </form>
      <div className="min-w-0 space-y-5">
        <Field label="Preview text"><textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={2000} className={area} /></Field>
        <div className={card}><p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted">{describe(d)}</p><div className="min-h-16 overflow-x-auto rounded-lg bg-sunk/40 p-4"><div style={css}>{out}</div></div>
          {warns.map((w) => <p key={w} role="status" className="mt-2 text-sm text-amber-700 dark:text-amber-400">⚠ {w}</p>)}
          <div className="mt-3 flex flex-wrap gap-2"><CopyBtn primary value={out} label="Copy text" meta={{ sid: "builder", name: name, cat: "custom", input: dt }} /><CopyBtn value={html} label="Copy HTML" /><button className={btn} onClick={openStudio}>Open in Design Studio</button></div></div>
        <A11yNote />
        <div className="flex flex-wrap gap-2"><button className={btnP} onClick={() => save(false)}>{editing ? "Update style" : "Save style"}</button>{editing && <button className={btn} onClick={() => save(true)}>Save as new</button>}<button className={btn} onClick={() => { setD(newStyle()); setEditing(null); setMsg("Started a new style."); }}>New style</button></div>
        <p role="status" className="min-h-5 text-sm text-muted">{msg}</p>
        <section aria-labelledby="my-h"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 id="my-h" className="font-display text-2xl font-semibold tracking-tight">Your styles ({custom.list.length})</h2>
          <div className="flex flex-wrap gap-2"><FileBtn label="Import JSON" accept=".json,application/json" max={1_000_000} onText={(tx) => { const r = parseStyles(tx); if (r.error) setMsg(r.error); else { custom.addMany(r.styles); setMsg(`Imported ${r.styles.length} style${r.styles.length === 1 ? "" : "s"}${r.skipped ? ` (${r.skipped} skipped)` : ""}.`); } }} /><button className={btn} disabled={!custom.list.length} onClick={() => downloadText("arofy-styles.json", exportStyles(custom.list), "application/json")}>Export all JSON</button></div></div>
          {custom.list.length ? <ul className="space-y-3">{custom.list.map((c) => (
            <li key={c.id} className={card}><div className="flex flex-wrap items-center gap-2"><label className="min-w-0 flex-1"><span className="sr-only">Rename {c.name}</span><input value={c.name} maxLength={40} onChange={(e) => custom.update({ ...c, name: e.target.value })} className={`${inp} font-medium`} /></label>
              <button className={btn} onClick={() => { setD(c); setEditing(c.id); setMsg(`Editing “${c.name}”.`); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button><CopyBtn value={applyCustom(c, dt || "Your text here")} aria={`Copy text in ${c.name}`} meta={{ sid: `custom:${c.id}`, name: c.name, cat: "custom", input: dt }} />
              <button className={btn} onClick={() => downloadText(`${c.name.replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase() || "style"}.json`, exportStyles([c]), "application/json")}>Export</button><ConfirmBtn label="Delete" onConfirm={() => { custom.remove(c.id); if (editing === c.id) setEditing(null); }} /></div>
              <p className="mt-2 whitespace-pre-wrap break-words text-lg">{applyCustom(c, dt || "Your text here")}</p><p className="text-xs text-muted">{describe(c)}</p></li>))}</ul>
            : <p className="rounded-xl border border-dashed border-line p-6 text-muted">No saved styles yet. Build one on the left and press Save. Styles stay in this browser; export them as JSON to move or back them up.</p>}</section>
      </div>
    </div>
  );
}
