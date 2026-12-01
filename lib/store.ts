"use client";
import { useEffect, useState } from "react";
import type { CustomStyle } from "./custom-style";
import { setExtraStyles } from "./style-utils";
import { toStyle } from "./custom-style";
import { CATEGORIES } from "./transforms";

import { KEYS } from "./keys";
export { KEYS, DATA_SETS } from "./keys";
export function readStore<T>(key: string, fb: T): T { try { const v = localStorage.getItem(key); return v === null ? fb : (JSON.parse(v) as T); } catch { return fb; } }
export function writeStore<T>(key: string, v: T): boolean { try { localStorage.setItem(key, JSON.stringify(v)); dispatchEvent(new CustomEvent("arofy-store", { detail: key })); return true; } catch { return false; } }
export function clearStore(key: string) { try { localStorage.removeItem(key); dispatchEvent(new CustomEvent("arofy-store", { detail: key })); } catch {} }

/** Reactive localStorage value. Starts at the fallback so server and client markup match, then loads after mount. */
export function useStore<T>(key: string, fb: T): [T, (u: T | ((p: T) => T)) => boolean] {
  const [v, setV] = useState<T>(fb);
  useEffect(() => {
    const load = () => setV(readStore(key, fb));
    const on = (e: Event) => { if ((e as CustomEvent).detail === key) load(); }, st = (e: StorageEvent) => { if (e.key === key || e.key === null) load(); };
    load(); addEventListener("arofy-store", on); addEventListener("storage", st);
    return () => { removeEventListener("arofy-store", on); removeEventListener("storage", st); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return [v, (u) => writeStore(key, typeof u === "function" ? (u as (p: T) => T)(readStore(key, fb)) : u)];
}

export type Activity = { id: string; t: number; sid: string; name: string; cat: string; input: string; out: string };
export const recordingOn = () => readStore<{ record?: boolean }>(KEYS.settings, {}).record !== false;
export function recordActivity(a: Omit<Activity, "id" | "t">) {
  if (!recordingOn()) return;
  const e: Activity = { ...a, id: Math.random().toString(36).slice(2, 9), t: Date.now(), input: a.input.slice(0, 500), out: a.out.slice(0, 1000) };
  writeStore(KEYS.activity, [e, ...readStore<Activity[]>(KEYS.activity, []).filter((x) => !(x.sid === e.sid && x.out === e.out))].slice(0, 60));
}
export const recentStyles = (log: Activity[], n = 8) => { const seen = new Set<string>(); return log.filter((a) => (seen.has(a.sid) ? false : (seen.add(a.sid), true))).slice(0, n); };
export const recentCats = (log: Activity[], n = 6) => [...new Set(log.map((a) => a.cat).filter((c) => CATEGORIES.some(([id]) => id === c)))].slice(0, n);

export function useCustomStyles() {
  const [list, set] = useStore<CustomStyle[]>(KEYS.custom, []);
  useEffect(() => { setExtraStyles(list.map(toStyle)); }, [list]);
  const styles = list.map(toStyle);
  return {
    list, styles,
    add: (c: CustomStyle) => set((p) => [c, ...p.filter((x) => x.id !== c.id)].slice(0, 100)),
    update: (c: CustomStyle) => set((p) => p.map((x) => (x.id === c.id ? c : x))),
    remove: (id: string) => set((p) => p.filter((x) => x.id !== id)),
    addMany: (cs: CustomStyle[]) => set((p) => [...cs, ...p].slice(0, 100)),
  };
}
