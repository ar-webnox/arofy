"use client";
import { createContext, memo, useCallback, useContext, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Download, Eraser, ArrowDown, Search, Star, X } from "lucide-react";
import { CATEGORIES, GROUPS, LEGACY_CAT_GROUP, POPULAR, PRESETS, STYLES, isTextStyle, matchStyle, type Style } from "@/lib/transforms";
import { KEYS, recentStyles, recordActivity, useStore, type Activity } from "@/lib/store";
import { SITE } from "@/lib/site";

const TEXT_COUNT = Math.floor(STYLES.filter(isTextStyle).length / 10) * 10;
type Status = { msg: string; err?: boolean };
type Ctx = {
  text: string; setText: (t: string) => void; src: string; norm: boolean; setNorm: (b: boolean) => void;
  group: string; setGroup: (g: string) => void; setCat: (c: string) => void; query: string; setQuery: (q: string) => void;
  copied: string; copy: (id: string, v: string, label?: string) => Promise<boolean>; status: Status; say: (msg: string, err?: boolean) => void;
  favs: string[]; toggleFav: (id: string) => void; recentIds: string[]; flash: string;
};
const Studio = createContext<Ctx | null>(null);
const useStudio = () => { const c = useContext(Studio); if (!c) throw new Error("StudioProvider missing"); return c; };

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [text, setText] = useState(""), [norm, setNorm] = useState(false), [group, setGroup] = useState("all"), [query, setQuery] = useState("");
  const [copied, setCopied] = useState(""), [status, setStatus] = useState<Status>({ msg: "" }), [flash, setFlash] = useState("");
  const [favs, setFavs] = useStore<string[]>(KEYS.favStyles, []), [log] = useStore<Activity[]>(KEYS.activity, []);
  const dtext = useDeferredValue(text), src = norm ? dtext.normalize("NFKC") : dtext;
  const textRef = useRef(text); textRef.current = text;
  const timer = useRef<number | undefined>(undefined);
  const say = useCallback((msg: string, err = false) => { setStatus({ msg, err }); clearTimeout(timer.current); timer.current = window.setTimeout(() => setStatus({ msg: "" }), 2600); }, []);
  const copy = useCallback(async (id: string, v: string, label?: string) => {
    let ok = true;
    try { await navigator.clipboard.writeText(v); } catch {
      try { const a = document.createElement("textarea"); a.value = v; a.style.cssText = "position:fixed;opacity:0"; document.body.append(a); a.select(); ok = document.execCommand("copy"); a.remove(); } catch { ok = false; }
    }
    if (!ok) { say("Couldn't copy. Select the text and copy it manually.", true); return false; }
    setCopied(id); setTimeout(() => setCopied((c) => (c === id ? "" : c)), 1600);
    const st = STYLES.find((x) => x.id === id);
    if (st) { recordActivity({ sid: st.id, name: st.name, cat: st.cat, input: textRef.current, out: v }); say(`Copied ${st.name}`); } else say(label ? `Copied ${label}` : "Copied");
    return true;
  }, [say]);
  const toggleFav = useCallback((id: string) => setFavs((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])), [setFavs]);
  const setCat = useCallback((c: string) => setGroup(LEGACY_CAT_GROUP[c] ?? c), []);
  useEffect(() => {
    const go = () => {
      const h = location.hash, id = h.match(/^#(?:cat|group)-([\w-]+)$/)?.[1], sid = h.match(/^#style-([\w-]+)$/)?.[1];
      if (id && (CATEGORIES.some(([c]) => c === id) || GROUPS.some(([g]) => g === id))) { setGroup(LEGACY_CAT_GROUP[id] ?? id); setQuery(""); document.getElementById("styles")?.scrollIntoView(); }
      else if (sid && STYLES.some((x) => x.id === sid)) {
        setGroup("all"); setQuery(""); setFlash(sid); setTimeout(() => setFlash(""), 2800);
        setTimeout(() => document.getElementById(`style-card-${sid}`)?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 120);
      }
    };
    go(); addEventListener("hashchange", go); return () => removeEventListener("hashchange", go);
  }, []);
  const recentIds = useMemo(() => recentStyles(log, 24).map((a) => a.sid).filter((id) => STYLES.some((s) => s.id === id)).slice(0, 12), [log]);
  return <Studio.Provider value={{ text, setText, src, norm, setNorm, group, setGroup, setCat, query, setQuery, copied, copy, status, say, favs, toggleFav, recentIds, flash }}>{children}</Studio.Provider>;
}

const SAMPLE = "Your text here";
type CardProps = { s: Style; out: string; placeholder: boolean; fav: boolean; done: boolean; flash: boolean; copy: Ctx["copy"]; toggleFav: Ctx["toggleFav"] };
const CardView = memo(function CardView({ s, out, placeholder, fav, done, flash, copy, toggleFav }: CardProps) {
  return (
    <li id={`style-card-${s.id}`} className={`flex flex-col gap-3 rounded-xl border bg-surface p-4 transition [contain-intrinsic-size:auto_132px] [content-visibility:auto] hover:shadow-sm ${flash ? "border-accent ring-2 ring-accent" : "border-line hover:border-accent/50"}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 text-xs font-medium uppercase tracking-wider text-muted">{s.name}{s.support === "limited" && <span title="Some devices lack fonts for these characters" className="ml-2 rounded-full bg-sunk px-2 py-0.5 text-[11px] normal-case tracking-normal">Limited fonts</span>}</p>
        <div className="flex shrink-0 gap-2">
          <button onClick={() => toggleFav(s.id)} aria-pressed={fav} aria-label={`${fav ? "Remove" : "Add"} ${s.name} ${fav ? "from" : "to"} favorites`} title={fav ? "Remove from favorites" : "Add to favorites"} className="grid size-10 place-items-center rounded-lg border border-line transition hover:bg-sunk"><Star size={16} className={fav ? "fill-accent text-accent" : "text-muted"} /></button>
          <button onClick={() => copy(s.id, out)} aria-label={`Copy ${s.name} text`} className={`flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition ${done ? "bg-accent text-accent-fg" : "border border-line hover:bg-sunk"}`}>{done ? <Check size={14} /> : <Copy size={14} />}{done ? "Copied" : "Copy"}</button>
        </div>
      </div>
      <p className={`whitespace-pre-wrap break-words rounded-lg bg-sunk/60 px-3 py-2 text-lg leading-snug ${placeholder ? "text-muted" : ""}`}>{out}</p>
      {s.note && <details className="text-xs text-muted"><summary className="cursor-pointer select-none hover:text-fg">About this style</summary><p className="mt-1">{s.note}</p></details>}
    </li>
  );
});
function StyleCard({ s, out }: { s: Style; out?: string }) {
  const { src, text, copied, copy, favs, toggleFav, flash } = useStudio();
  const shown = out ?? s.fn(src || SAMPLE);
  return <CardView s={s} out={shown} placeholder={!text} fav={favs.includes(s.id)} done={copied === s.id} flash={flash === s.id} copy={copy} toggleFav={toggleFav} />;
}

export function Hero() {
  const { text, setText } = useStudio();
  const demo = useMemo(() => ["bscript", "bold", "bubble", "fraktur"].map((id) => STYLES.find((s) => s.id === id)!), []);
  return (
    <section id="top" className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 sm:pt-24">
      <p className="mb-4 text-sm font-medium text-accent">Free Unicode text styler</p>
      <h1 className="max-w-3xl font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">{SITE.tagline}</h1>
      <p className="mt-5 max-w-xl text-lg text-muted">{SITE.name} converts plain words into {TEXT_COUNT}+ Unicode text styles you can copy and paste into any app.</p>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-2xl border border-line bg-surface p-3 shadow-sm">
          <label htmlFor="hero-input" className="sr-only">Text to style</label>
          <input id="hero-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste your text…" className="w-full rounded-xl bg-transparent px-3 py-3 text-lg outline-none placeholder:text-muted" />
          <a href="#styles" className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 font-medium text-accent-fg transition hover:opacity-90">Start styling <ArrowDown size={16} /></a>
        </div>
        <ul aria-label="Style preview" className="grid grid-cols-2 gap-3">
          {demo.map((s) => (
            <li key={s.id} className="truncate rounded-xl border border-line bg-surface px-4 py-3 text-lg">{s.fn(text || "Arofy")}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const TABS: [string, string][] = [["all", "All Styles"], ["fav", "Favorites"], ["recent", "Recent"], ...GROUPS.filter(([g]) => g !== "all").map(([g, n]): [string, string] => [g, n])];
const GROUP_COUNT: Record<string, number> = Object.fromEntries(GROUPS.map(([g]) => [g, g === "all" ? STYLES.length : STYLES.filter((s) => s.groups?.includes(g)).length]));
const groupLabel = (id: string) => TABS.find(([g]) => g === id)?.[1] ?? id;
function tabKeys(e: React.KeyboardEvent<HTMLElement>) {
  if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
  const tabs = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')], i = tabs.indexOf(document.activeElement as HTMLElement); if (i < 0) return;
  e.preventDefault(); const n = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length; tabs[n].focus(); tabs[n].click();
}

export function Workspace() {
  const { text, setText, src, norm, setNorm, group, setGroup, query, setQuery, favs, recentIds, copied, copy, status, say } = useStudio();
  const q = query.trim().toLowerCase();
  const list = useMemo(() => {
    let l = group === "all" ? STYLES : group === "fav" ? STYLES.filter((s) => favs.includes(s.id)) : group === "recent" ? recentIds.map((id) => STYLES.find((s) => s.id === id)!).filter(Boolean) : STYLES.filter((s) => s.groups?.includes(group));
    if (q) l = l.filter((s) => matchStyle(s, q));
    return l;
  }, [group, q, favs, recentIds]);
  const items = useMemo(() => list.map((s) => ({ s, out: s.fn(src || SAMPLE) })), [list, src]);
  const all = items.map((i) => `${i.s.name}\n${i.out}`).join("\n\n");
  const download = () => { const u = URL.createObjectURL(new Blob([all], { type: "text/plain;charset=utf-8" })), a = document.createElement("a"); a.href = u; a.download = "arofy-styles.txt"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1500); say(`Downloaded ${items.length} styles`); };
  const tab = (on: boolean) => `shrink-0 rounded-full border px-4 py-1.5 text-sm transition ${on ? "border-fg bg-fg text-bg" : "border-line bg-surface text-muted hover:text-fg"}`;
  const tool = "inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-medium transition hover:bg-sunk disabled:opacity-40 disabled:hover:bg-transparent";
  return (
    <section id="styles" aria-labelledby="ws-h" className="border-y border-line bg-sunk/50 py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="ws-h" className="font-display text-3xl font-semibold tracking-tight">Text style workspace</h2>
        <div className="mt-6 rounded-2xl border border-line bg-surface p-4 shadow-sm">
          <label htmlFor="ws-input" className="sr-only">Your text</label>
          <textarea id="ws-input" value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={5000} placeholder="Type or paste your text… line breaks are kept." className="w-full resize-y bg-transparent text-xl outline-none placeholder:text-muted" />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-sm text-muted">
            <span aria-live="polite">{[...text].length.toLocaleString()} characters</span>
            <span className="flex flex-wrap items-center gap-3">
              <label className="flex min-h-10 cursor-pointer items-center gap-2" title="Converts already-styled letters (like 𝓗𝓲) to plain text first, so you can restyle pasted fancy text"><input type="checkbox" checked={norm} onChange={(e) => setNorm(e.target.checked)} className="size-4 accent-[var(--accent)]" />Restyle already-styled text</label>
              <button onClick={() => setText("")} disabled={!text} className="flex min-h-10 items-center gap-1.5 rounded-md px-2 transition hover:text-fg disabled:opacity-40"><Eraser size={14} />Clear</button>
            </span>
          </div>
        </div>
        <div className="relative mt-4">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
          <label htmlFor="style-search" className="sr-only">Search styles</label>
          <input id="style-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search styles: bold, gothic, upside down, circled…" className="min-h-11 w-full rounded-xl border border-line bg-surface pl-9 pr-10 text-sm outline-none placeholder:text-muted focus:border-accent" />
          {query && <button onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted hover:text-fg"><X size={16} /></button>}
        </div>
        <div role="tablist" aria-label="Style groups" onKeyDown={tabKeys} className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          {TABS.map(([id, name]) => { const n = id === "fav" ? favs.length : id === "recent" ? recentIds.length : GROUP_COUNT[id]; return (
            <button key={id} role="tab" id={`tab-${id}`} tabIndex={group === id ? 0 : -1} aria-selected={group === id} aria-controls="style-panel" onClick={() => setGroup(id)} className={tab(group === id)}>{id === "fav" && <Star size={12} className="mr-1 inline -translate-y-px" aria-hidden />}{name} <span className="opacity-60">{n}</span></button>); })}
        </div>
        <div id="style-panel" role="tabpanel" aria-labelledby={`tab-${group}`} className="mt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted">{items.length} {items.length === 1 ? "style" : "styles"} · {groupLabel(group).toLowerCase()}{q ? ` matching “${query.trim()}”` : ""}{norm ? " · restyling enabled" : ""}</p>
            <span className="flex flex-wrap gap-2"><button className={tool} disabled={!items.length} onClick={async () => { if (await copy("all", all, `${items.length} styles`)) say(`Copied all ${items.length} styles`); }}>{copied === "all" ? <Check size={14} /> : <Copy size={14} />}Copy all</button><button className={tool} disabled={!items.length} onClick={download}><Download size={14} />Download TXT</button></span>
          </div>
          <p role="status" className={`mb-3 min-h-5 text-sm ${status.err ? "text-red-600 dark:text-red-400" : "text-accent"}`}>{status.msg}</p>
          {items.length ? <ul className="grid gap-3 md:grid-cols-2">{items.map(({ s, out }) => <StyleCard key={s.id} s={s} out={out} />)}</ul> : (
            <div className="rounded-xl border border-dashed border-line p-10 text-center text-muted">
              <p>{group === "fav" && !q ? "No favorites yet. Tap the star on any style to keep it here." : group === "recent" && !q ? "Copy a style and it will appear here." : `No styles match “${query.trim()}”.`}</p>
              <button onClick={() => { setQuery(""); setGroup("all"); }} className="mt-3 min-h-10 rounded-lg border border-line px-3 text-sm hover:bg-sunk">Show all styles</button>
            </div>
          )}
          <p className="mt-4 text-xs text-muted">Every style copies as real Unicode text. Not every device has fonts for every character, so a few styles may show empty boxes on older systems; styles marked “Limited fonts” are the most affected. Decorative Unicode can also be read letter by letter by screen readers.</p>
        </div>
      </div>
    </section>
  );
}

export function Popular() {
  return (
    <section aria-labelledby="pop-h" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h2 id="pop-h" className="font-display text-3xl font-semibold tracking-tight">Popular styles</h2>
      <p className="mt-2 text-muted">The most-copied looks, updated live with your text.</p>
      <ul className="mt-6 grid gap-3 md:grid-cols-2">{POPULAR.map((id) => <StyleCard key={id} s={STYLES.find((s) => s.id === id)!} />)}</ul>
    </section>
  );
}

export function Presets() {
  const { setText, setCat } = useStudio();
  return (
    <section aria-labelledby="pre-h" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <h2 id="pre-h" className="font-display text-3xl font-semibold tracking-tight">Featured typography presets</h2>
      <p className="mt-2 text-muted">One click loads sample text and the style family that suits it.</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PRESETS.map((p) => {
          const s = STYLES.find((x) => x.cat === p.cat)!;
          return (
            <li key={p.label}>
              <button onClick={() => { setText(p.text); setCat(p.cat); document.getElementById("styles")?.scrollIntoView({ behavior: "smooth" }); }} className="h-full w-full rounded-xl border border-line bg-surface p-4 text-left transition hover:border-accent/50 hover:shadow-sm">
                <span className="text-xs font-medium uppercase tracking-wider text-muted">{p.label}</span>
                <span className="mt-2 block break-words text-xl">{s.fn(p.text)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
