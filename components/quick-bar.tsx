"use client";
import { styleById } from "@/lib/style-utils";
import { KEYS, recentStyles, useCustomStyles, useStore, type Activity } from "@/lib/store";

const link = "inline-flex min-h-8 shrink-0 items-center rounded-full border border-line bg-surface px-3 text-xs font-medium text-muted transition hover:text-fg";
/** Quick access: shortcuts to power features plus your most recent styles. */
export function QuickBar() {
  useCustomStyles();
  const [log] = useStore<Activity[]>(KEYS.activity, []), recent = recentStyles(log, 12).filter((r) => styleById(r.sid)).slice(0, 4);
  return (
    <div className="border-b border-line bg-sunk/40">
      <div role="toolbar" aria-label="Quick access" className="mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto px-4 py-2 sm:px-6">
        <span className="shrink-0 text-xs font-medium uppercase tracking-wider text-muted">Quick</span>
        <a href="/discover" className={link}>🎲 Random style</a><a href="/compare" className={link}>Compare</a><a href="/style-builder" className={link}>Style Builder</a><a href="/workspace" className={link}>My Workspace</a>
        {recent.length > 0 && <><span className="mx-1 h-4 w-px shrink-0 bg-line" aria-hidden /><span className="shrink-0 text-xs text-muted">Recent</span>{recent.map((r) => <a key={r.sid} href={`/compare?s=${encodeURIComponent(r.sid)}`} className={link}>{r.name}</a>)}</>}
        <button type="button" onClick={() => dispatchEvent(new Event("arofy-shortcuts"))} className={`${link} ml-auto`} aria-label="Keyboard shortcuts">Shortcuts <kbd className="ml-1 rounded border border-line px-1">?</kbd></button>
      </div>
    </div>
  );
}
