"use client";
import { useMemo, useState } from "react";
import { applyCustom, describe, exportStyles, parseStyles } from "@/lib/custom-style";
import { PRESETS } from "@/lib/design-presets";
import { buildBackup, mergeRows, parseBackup } from "@/lib/backup";
import { projectJson, parseProject, type Project } from "@/lib/projects";
import { DATA_SETS, KEYS, readStore, recentCats, recentStyles, useCustomStyles, useStore, writeStore, type Activity } from "@/lib/store";
import { catName } from "@/lib/style-utils";
import { PresetCanvas, openInStudio } from "./preset-canvas";
import { ConfirmBtn, CopyBtn, FileBtn, Toggle, btn, card, downloadText } from "./ui";

const when = (t: number) => new Date(t).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const H = ({ id, children }: { id: string; children: React.ReactNode }) => <h2 id={id} className="font-display text-2xl font-semibold tracking-tight">{children}</h2>;
const empty = (t: string) => <p className="rounded-xl border border-dashed border-line p-5 text-sm text-muted">{t}</p>;

export function WorkspaceApp() {
  const custom = useCustomStyles(), [log, setLog] = useStore<Activity[]>(KEYS.activity, []), [projects, setProjects] = useStore<Project[]>(KEYS.projects, []), [favs, setFavs] = useStore<string[]>(KEYS.favPresets, []);
  const [settings, setSettings] = useStore<{ record?: boolean }>(KEYS.settings, {}), [names] = useStore<unknown[]>(KEYS.usernames, []), [social] = useStore<unknown[]>(KEYS.social, []), [msg, setMsg] = useState(""), [merge, setMerge] = useState(true);
  const recent = recentStyles(log, 8), cats = recentCats(log), counts: Record<string, number> = { [KEYS.custom]: custom.list.length, [KEYS.activity]: log.length, [KEYS.projects]: projects.length, [KEYS.favPresets]: favs.length, [KEYS.usernames]: names.length, [KEYS.social]: social.length };
  const favDocs = useMemo(() => favs.map((id) => PRESETS.find((p) => p.id === id)).filter((p): p is (typeof PRESETS)[number] => !!p).map((p) => ({ id: p.id, name: p.name, doc: p.doc() })), [favs]);
  const sorted = [...projects].sort((a, b) => b.updated - a.updated);
  const exportAll = () => { downloadText("arofy-backup.json", buildBackup(Object.fromEntries(DATA_SETS.map((d) => [d.key, readStore<unknown[]>(d.key, [])]))), "application/json"); setMsg("Backup downloaded."); };
  const importAll = (text: string) => {
    const r = parseBackup(text); if (r.error) { setMsg(r.error); return; }
    for (const [k, rows] of Object.entries(r.data)) writeStore(k, merge ? mergeRows(readStore<unknown[]>(k, []), rows, k === KEYS.activity ? 60 : 200) : rows);
    setMsg(`Imported ${Object.values(r.counts).reduce((a, b) => a + b, 0)} items${r.skipped ? ` (${r.skipped} invalid rows skipped)` : ""}.`);
  };
  const importProject = (text: string) => { const r = parseProject(text); if ("error" in r) { setMsg(r.error); return; } setProjects((p) => [{ id: Math.random().toString(36).slice(2, 9), name: r.name, updated: Date.now(), doc: r.doc }, ...p].slice(0, 40)); setMsg(`Imported project “${r.name}”.`); };
  return (
    <div className="space-y-12">
      <p role="status" className="min-h-5 text-sm text-muted">{msg}</p>
      <section aria-labelledby="w-recent" className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><H id="w-recent">Recently used</H><ConfirmBtn label="Clear history" disabled={!log.length} onConfirm={() => { setLog([]); setMsg("History cleared."); }} /></div>
        {recent.length ? <><div className="flex flex-wrap gap-2">{recent.map((r) => <a key={r.sid} href={`/compare?s=${encodeURIComponent(r.sid)}`} className={btn}>{r.name}</a>)}</div>{cats.length > 0 && <div><h3 className="mb-2 text-sm font-medium">Recently used categories</h3><div className="flex flex-wrap gap-2">{cats.map((c) => <a key={c} href={`/#cat-${c}`} className={btn}>{catName(c)}</a>)}</div></div>}</> : empty("Nothing yet. Copy a style or tool result anywhere on AROFY and it shows up here.")}</section>
      <section aria-labelledby="w-log" className="space-y-3"><H id="w-log">Recent transformations</H>
        {log.length ? <ul className="space-y-2">{log.slice(0, 20).map((a) => <li key={a.id} className={`${card} flex items-start gap-2 !p-3`}><div className="min-w-0 flex-1"><p className="text-xs text-muted">{a.name} · {when(a.t)}</p>{a.input && <p className="truncate text-sm text-muted">{a.input}</p>}<p className="whitespace-pre-wrap break-words">{a.out}</p></div><CopyBtn value={a.out} aria={`Copy ${a.name} result again`} /></li>)}</ul> : empty("Your copied results appear here, newest first (up to 60 are kept).")}</section>
      <section aria-labelledby="w-custom" className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><H id="w-custom">Custom styles ({custom.list.length})</H><span className="flex flex-wrap gap-2"><a href="/style-builder" className={btn}>Open Style Builder</a><button className={btn} disabled={!custom.list.length} onClick={() => downloadText("arofy-styles.json", exportStyles(custom.list), "application/json")}>Export JSON</button><FileBtn label="Import JSON" accept=".json,application/json" onText={(t) => { const r = parseStyles(t); if (r.error) setMsg(r.error); else { custom.addMany(r.styles); setMsg(`Imported ${r.styles.length} style(s).`); } }} /></span></div>
        {custom.list.length ? <ul className="grid gap-2 sm:grid-cols-2">{custom.list.map((c) => <li key={c.id} className={`${card} !p-3`}><p className="font-medium">{c.name}</p><p className="whitespace-pre-wrap break-words text-lg">{applyCustom(c, "Sample")}</p><p className="text-xs text-muted">{describe(c)}</p></li>)}</ul> : empty("No custom styles yet. Create one in the Style Builder or save a suggestion from Discover.")}</section>
      <section aria-labelledby="w-proj" className="space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><H id="w-proj">Design projects &amp; recent designs</H><FileBtn label="Import project JSON" accept=".json,application/json" max={3_000_000} onText={importProject} /></div>
        {sorted.length ? <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{sorted.map((p) => <li key={p.id} className="overflow-hidden rounded-xl border border-line bg-surface"><div className="bg-sunk p-3"><PresetCanvas doc={p.doc} w={220} label={`${p.name} preview`} /></div><div className="space-y-2 p-3"><p className="font-medium">{p.name}</p><p className="text-xs text-muted">{p.auto ? "Autosaved · " : "Saved · "}{when(p.updated)}</p>
          <div className="flex flex-wrap gap-2"><button className={btn} onClick={() => openInStudio({ project: p.id })}>Open</button><button className={btn} onClick={() => downloadText(`${p.name.replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase() || "project"}.json`, projectJson(p.name, p.doc), "application/json")}>Export</button><ConfirmBtn label="Delete" onConfirm={() => setProjects((l) => l.filter((x) => x.id !== p.id))} /></div></div></li>)}</ul> : empty("No designs yet. Edits in the Design Studio are autosaved here and you can save named projects from the Projects panel.")}</section>
      <section aria-labelledby="w-fav" className="space-y-3"><H id="w-fav">Favorite design presets</H>
        {favDocs.length ? <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{favDocs.map((f) => <li key={f.id} className="overflow-hidden rounded-xl border border-line bg-surface"><div className="bg-sunk p-3"><PresetCanvas doc={f.doc} w={200} label={`${f.name} preset`} /></div><div className="flex items-center gap-2 p-3"><span className="mr-auto text-sm font-medium">{f.name}</span><button className={btn} onClick={() => openInStudio({ presetId: f.id })}>Use</button><button className={btn} aria-label={`Remove ${f.name} from favorites`} onClick={() => setFavs((l) => l.filter((x) => x !== f.id))}>Remove</button></div></li>)}</ul> : empty("Star presets in the Design Studio gallery to keep them here.")}</section>
      <section aria-labelledby="w-data" className="space-y-4"><H id="w-data">Settings &amp; data</H>
        <div className={`${card} space-y-3`}><Toggle label="Remember recent activity (copied styles and transformations)" v={settings.record !== false} on={(b) => { setSettings({ ...settings, record: b }); setMsg(b ? "Activity tracking is on." : "Activity tracking is off. Existing history is kept until you clear it."); }} /><p className="text-xs text-muted">Everything on this page is stored only in this browser (localStorage). Nothing is uploaded and clearing site data removes it.</p></div>
        <div className={`${card} space-y-3`}><div className="flex flex-wrap items-center gap-2"><button className={btn} onClick={exportAll}>Export everything (JSON)</button><FileBtn label="Import backup" accept=".json,application/json" max={6_000_000} onText={importAll} /><Toggle label="Merge with existing data (otherwise replace)" v={merge} on={setMerge} /></div>
          <table className="w-full text-sm"><caption className="sr-only">Stored data</caption><thead><tr className="text-left text-muted"><th className="py-1 font-medium">Data</th><th className="py-1 font-medium">Items</th><th className="py-1"><span className="sr-only">Clear</span></th></tr></thead><tbody>{DATA_SETS.map((d) => <tr key={d.key} className="border-t border-line"><td className="py-2">{d.label}</td><td className="tabular-nums">{counts[d.key] ?? 0}</td><td className="py-1.5 text-right"><ConfirmBtn label="Clear" disabled={!counts[d.key]} onConfirm={() => { writeStore(d.key, []); setMsg(`${d.label} cleared.`); }} /></td></tr>)}</tbody></table>
          <ConfirmBtn label="Clear all my data" confirmLabel="Click again to erase everything" onConfirm={() => { DATA_SETS.forEach((d) => writeStore(d.key, [])); setMsg("All AROFY data cleared from this browser."); }} /></div></section>
    </div>
  );
}
