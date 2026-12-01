import { FONTS } from "./design";
import { TEXT_STYLES, applyStyle, styleById } from "./style-utils";
import type { Style } from "./transforms";

export type CTypo = { font: string; weight: number; italic: boolean; size: number; ls: number; color: string; gradient: boolean; g1: string; g2: string };
export type CustomStyle = { id: string; name: string; base: string; then: string; caseMode: "none" | "upper" | "lower" | "alt"; spacing: "none" | "space" | "thin" | "dot"; deco: "none" | "under" | "dunder" | "strike" | "slash" | "over"; letterL: string; letterR: string; wrapL: string; wrapR: string; typo: CTypo };
export const DECOS = { none: "", under: "\u0332", dunder: "\u0333", strike: "\u0336", slash: "\u0338", over: "\u0305" } as const;
export const SPACERS = { none: "", space: " ", thin: "\u2009", dot: "·" } as const;
export const WRAPS: [string, string][] = [["", ""], ["✦ ", " ✦"], ["✧ ", " ✧"], ["♡ ", " ♡"], ["【", "】"], ["「", "」"], ["꧁ ", " ꧂"], ["«", "»"], ["⚔ ", " ⚔"], ["☾ ", " ☽"], ["•", "•"], ["~", "~"]];
export const rid = () => Math.random().toString(36).slice(2, 9);
export const defaultTypo = (): CTypo => ({ font: "inter", weight: 600, italic: false, size: 40, ls: 0, color: "#1a1916", gradient: false, g1: "#d9481f", g2: "#7c3aed" });
export const newStyle = (o: Partial<CustomStyle> = {}): CustomStyle => ({ id: rid(), name: "My style", base: "bold", then: "none", caseMode: "none", spacing: "none", deco: "none", letterL: "", letterR: "", wrapL: "", wrapR: "", typo: defaultTypo(), ...o });

const seg = (w: string) => (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" ? Array.from(new Intl.Segmenter().segment(w), (x) => x.segment) : [...w]);
const alt = (l: string) => { let i = 0; return [...l].map((c) => (c.toLowerCase() === c.toUpperCase() ? c : i++ % 2 ? c.toUpperCase() : c.toLowerCase())).join(""); };

/** Pipeline: case → base alphabet → second alphabet → per-letter marks/wrappers/spacing → whole-line wrapper. Unsupported characters pass through. */
export function applyCustom(cs: CustomStyle, text: string): string {
  const mark = DECOS[cs.deco] ?? "", sp = SPACERS[cs.spacing] ?? "";
  return text.split("\n").map((l) => {
    let t = cs.caseMode === "upper" ? l.toUpperCase() : cs.caseMode === "lower" ? l.toLowerCase() : cs.caseMode === "alt" ? alt(l) : l;
    t = applyStyle(styleById(cs.base), t);
    if (cs.then !== "none") t = applyStyle(styleById(cs.then), t);
    if (mark || cs.letterL || cs.letterR || sp) t = t.split(" ").map((w) => seg(w).map((c) => cs.letterL + c + mark + cs.letterR).join(sp)).join(sp ? "  " : " ");
    return cs.wrapL + t + cs.wrapR;
  }).join("\n");
}
export function compat(cs: CustomStyle): string[] {
  const w: string[] = [];
  if (cs.then !== "none" && cs.base !== "none") { const a = applyStyle(styleById(cs.base), "Abc1"); if (applyStyle(styleById(cs.then), a) === a) w.push("The second style has no effect after the first: both replace letters and only one alphabet can apply. Use a decoration, wrapper or spacing to combine looks."); }
  if (cs.spacing !== "none") w.push("Spaced letters are read letter by letter by screen readers.");
  return w;
}
export const toStyle = (cs: CustomStyle): Style => ({ id: `custom:${cs.id}`, name: cs.name, cat: "custom", fn: (t) => applyCustom(cs, t) });
export const describe = (cs: CustomStyle) => [styleById(cs.base)?.name, cs.then !== "none" && styleById(cs.then)?.name, cs.deco !== "none" && ({ under: "Underline", dunder: "Double underline", strike: "Strikethrough", slash: "Slash", over: "Overline" })[cs.deco], (cs.wrapL || cs.wrapR) && `${cs.wrapL.trim()}…${cs.wrapR.trim()}`, cs.spacing !== "none" && "Spaced"].filter(Boolean).join(" + ") || "Plain";

// ---- JSON import / export (validated: nothing from a file is trusted)
const oneOf = <T extends string>(v: unknown, a: readonly T[], d: T) => (a.includes(v as T) ? (v as T) : d);
const str = (v: unknown, n: number) => (typeof v === "string" ? [...v].slice(0, n).join("") : "");
const num = (v: unknown, lo: number, hi: number, d: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const col = (v: unknown, d: string) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : d);
export function sanitizeStyle(x: unknown): CustomStyle | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>, t = (o.typo && typeof o.typo === "object" ? o.typo : {}) as Record<string, unknown>, d = defaultTypo(), ids = TEXT_STYLES.map((s) => s.id);
  if (typeof o.base !== "string" && typeof o.name !== "string") return null;
  return { id: rid(), name: str(o.name, 40).trim() || "Imported style", base: oneOf(o.base, ["none", ...ids], "none"), then: oneOf(o.then, ["none", ...ids], "none"), caseMode: oneOf(o.caseMode, ["none", "upper", "lower", "alt"], "none"), spacing: oneOf(o.spacing, ["none", "space", "thin", "dot"], "none"), deco: oneOf(o.deco, ["none", "under", "dunder", "strike", "slash", "over"], "none"), letterL: str(o.letterL, 6), letterR: str(o.letterR, 6), wrapL: str(o.wrapL, 12), wrapR: str(o.wrapR, 12),
    typo: { font: oneOf(t.font, FONTS.map((f) => f.id), d.font), weight: Math.round(num(t.weight, 100, 900, d.weight) / 100) * 100, italic: t.italic === true, size: num(t.size, 12, 160, d.size), ls: num(t.ls, -5, 30, 0), color: col(t.color, d.color), gradient: t.gradient === true, g1: col(t.g1, d.g1), g2: col(t.g2, d.g2) } };
}
export function parseStyles(text: string): { styles: CustomStyle[]; skipped: number; error?: string } {
  if (text.length > 1_000_000) return { styles: [], skipped: 0, error: "File is too large." };
  let j: unknown; try { j = JSON.parse(text.replace(/^\uFEFF/, "")); } catch { return { styles: [], skipped: 0, error: "This isn't valid JSON." }; }
  const raw = Array.isArray(j) ? j : Array.isArray((j as { styles?: unknown })?.styles) ? (j as { styles: unknown[] }).styles : j && typeof j === "object" ? [j] : [];
  const styles = raw.slice(0, 100).map(sanitizeStyle).filter((s): s is CustomStyle => !!s);
  return { styles, skipped: raw.length - styles.length, error: styles.length ? undefined : "No AROFY styles found in this file." };
}
export const exportStyles = (list: CustomStyle[]) => JSON.stringify({ app: "arofy", type: "custom-styles", version: 1, styles: list }, null, 2);

// ---- random generation (used by Discover)
const BASES = ["double", "sans", "script", "bscript", "bold", "sbold", "italic", "bitalic", "fraktur", "bfraktur", "smallcaps", "bubble", "mono", "full", "sitalic", "sbitalic", "squared", "negcircled", "parenthesized"];
export function randomStyle(rnd: () => number = Math.random): CustomStyle {
  const p = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)], w = rnd() < 0.7 ? p(WRAPS) : (["", ""] as [string, string]);
  const cs = newStyle({ base: p(BASES), deco: rnd() < 0.3 ? p(["under", "dunder", "over"] as const) : "none", wrapL: w[0], wrapR: w[1], spacing: rnd() < 0.1 ? p(["thin", "dot"] as const) : "none", caseMode: rnd() < 0.1 ? p(["upper", "alt"] as const) : "none" });
  return { ...cs, name: describe(cs) };
}
const ADJ: Record<string, string[]> = { fancy: ["cursive", "bold", "italic"], cursive: ["fancy", "italic", "decorative"], bold: ["italic", "fancy", "gothic"], italic: ["bold", "cursive", "fancy"], gothic: ["bold", "fancy", "decorative"], small: ["mono", "super", "sub"], bubble: ["fancy", "decorative", "mono"], mono: ["small", "bold", "bubble"], super: ["sub", "small"], sub: ["super", "small"], glitch: ["decorative", "gothic"], decorative: ["glitch", "fancy", "cursive"] };
export function related(id: string, n = 6): Style[] {
  const s = TEXT_STYLES.find((x) => x.id === id); if (!s) return [];
  const order = [s.cat, ...(ADJ[s.cat] ?? [])];
  return order.flatMap((c) => TEXT_STYLES.filter((x) => x.cat === c && x.id !== id)).slice(0, n);
}
