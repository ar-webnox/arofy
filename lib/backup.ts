import { sanitizeStyle } from "./custom-style";
import { validateDoc } from "./projects";
import { KEYS } from "./keys";
const s = (v: unknown, n: number) => (typeof v === "string" ? [...v].slice(0, n).join("") : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : Date.now());
type Row = Record<string, unknown>;
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.filter((x): x is Row => !!x && typeof x === "object").slice(0, 200) : []);
const CHECK: Record<string, (r: Row) => unknown> = {
  [KEYS.custom]: (r) => sanitizeStyle(r),
  [KEYS.activity]: (r) => (typeof r.sid === "string" && typeof r.out === "string" ? { id: s(r.id, 12) || Math.random().toString(36).slice(2, 9), t: num(r.t), sid: s(r.sid, 60), name: s(r.name, 60), cat: s(r.cat, 20), input: s(r.input, 500), out: s(r.out, 1000) } : null),
  [KEYS.projects]: (r) => { const doc = validateDoc(r.doc); return doc && typeof r.id === "string" ? { id: s(r.id, 24), name: s(r.name, 60) || "Project", updated: num(r.updated), doc, ...(r.auto === true ? { auto: true } : {}) } : null; },
  [KEYS.usernames]: (r) => (typeof r.id === "string" && typeof r.text === "string" ? { id: s(r.id, 300), text: s(r.text, 300) } : null),
  [KEYS.social]: (r) => (typeof r.id === "string" && typeof r.text === "string" ? { id: s(r.id, 300), text: s(r.text, 5000), platform: s(r.platform, 60) } : null),
};
export const buildBackup = (data: Record<string, unknown>) => JSON.stringify({ app: "arofy", type: "backup", version: 1, exported: new Date().toISOString(), data }, null, 2);
/** Validates a backup file. Unknown keys are ignored; every row is re-sanitized. */
export function parseBackup(text: string): { data: Record<string, unknown[]>; counts: Record<string, number>; skipped: number; error?: string } {
  const fail = (error: string) => ({ data: {}, counts: {}, skipped: 0, error });
  if (text.length > 6_000_000) return fail("File is too large.");
  let j: unknown; try { j = JSON.parse(text.replace(/^\uFEFF/, "")); } catch { return fail("This isn't valid JSON."); }
  const root = j as Row; if (!root || root.app !== "arofy" || root.type !== "backup" || typeof root.data !== "object" || !root.data) return fail("This isn't an AROFY backup file.");
  const out: Record<string, unknown[]> = {}, counts: Record<string, number> = {}; let skipped = 0;
  for (const k of Object.keys(CHECK)) { const src = (root.data as Row)[k]; if (!Array.isArray(src)) continue; const ok = rows(src).map(CHECK[k]).filter(Boolean); skipped += src.length - ok.length; out[k] = ok; counts[k] = ok.length; }
  if (k_favs(root.data as Row)) { const f = ((root.data as Row)[KEYS.favPresets] as unknown[]).filter((x): x is string => typeof x === "string").map((x) => s(x, 40)).slice(0, 50); out[KEYS.favPresets] = f; counts[KEYS.favPresets] = f.length; }
  return Object.keys(out).length ? { data: out, counts, skipped } : fail("No AROFY data found in this file.");
}
const k_favs = (d: Row) => Array.isArray(d[KEYS.favPresets]);
/** Merge imported rows into existing ones, de-duplicating by id (strings de-duplicate by value). */
export function mergeRows(existing: unknown[], incoming: unknown[], cap = 200): unknown[] {
  const idOf = (x: unknown) => (typeof x === "string" ? x : (x as { id?: string })?.id), seen = new Set(existing.map(idOf));
  return [...existing, ...incoming.filter((x) => !seen.has(idOf(x)))].slice(0, cap);
}
