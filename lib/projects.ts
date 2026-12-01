import { FONTS, mkLayer, solidBg, type Bg, type Doc, type Layer } from "./design";
export type Project = { id: string; name: string; updated: number; doc: Doc; auto?: boolean };
const oneOf = <T extends string>(v: unknown, a: readonly T[], d: T) => (a.includes(v as T) ? (v as T) : d);
const str = (v: unknown, n: number) => (typeof v === "string" ? [...v].slice(0, n).join("") : "");
const num = (v: unknown, lo: number, hi: number, d: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const col = (v: unknown, d: string) => (typeof v === "string" && /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v) ? v : d);
const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

function sanLayer(x: unknown): Layer | null {
  if (!x || typeof x !== "object") return null;
  const o = obj(x), f = obj(o.fill), sh = obj(o.shadow), gl = obj(o.glow), ex = obj(o.extrude), st = obj(o.stroke), hl = obj(o.hl), d = mkLayer();
  const stops = Array.isArray(f.stops) ? f.stops.slice(0, 6).map((c) => col(c, "#ffffff")) : [];
  return mkLayer({ text: str(o.text, 5000), font: oneOf(o.font, FONTS.map((q) => q.id), "inter"), size: num(o.size, 8, 1200, d.size), weight: Math.round(num(o.weight, 100, 900, 700) / 100) * 100, italic: o.italic === true, ls: num(o.ls, -20, 200, 0), lh: num(o.lh, 0.5, 4, 1.1), align: oneOf<Layer["align"]>(o.align, ["left", "center", "right"], "center"), caps: oneOf<Layer["caps"]>(o.caps, ["none", "upper", "lower"], "none"), opacity: num(o.opacity, 0, 1, 1), x: num(o.x, -5000, 9000, 540), y: num(o.y, -5000, 9000, 540), rot: num(o.rot, -360, 360, 0),
    fill: { type: oneOf(f.type, ["solid", "linear", "radial", "none"], "solid"), stops: stops.length >= 2 ? stops : [stops[0] ?? "#ffffff", stops[0] ?? "#ffffff"], angle: num(f.angle, 0, 360, 90) },
    shadow: { on: sh.on === true, x: num(sh.x, -200, 200, 6), y: num(sh.y, -200, 200, 6), blur: num(sh.blur, 0, 200, 12), color: col(sh.color, "#00000088") }, glow: { on: gl.on === true, blur: num(gl.blur, 0, 300, 24), color: col(gl.color, "#ff2bd6") },
    extrude: { on: ex.on === true, depth: num(ex.depth, 1, 100, 12), color: col(ex.color, "#111111") }, stroke: { on: st.on === true, w: num(st.w, 0, 100, 6), color: col(st.color, "#111111") }, hl: { on: hl.on === true, color: col(hl.color, "#111111"), pad: num(hl.pad, 0, 200, 16) }, deco: oneOf<Layer["deco"]>(o.deco, ["none", "underline", "line-through"], "none") });
}
function sanBg(x: unknown): Bg {
  const o = obj(x), c1 = col(o.c1, "#faf9f7"), t = oneOf(o.type, ["solid", "linear", "radial", "transparent", "image"], "solid");
  return { ...solidBg(c1), type: t === "image" ? "solid" : t, c2: col(o.c2, c1), angle: num(o.angle, 0, 360, 90), fit: oneOf(o.fit, ["cover", "contain"], "cover"), scale: num(o.scale, 0.2, 4, 1), ox: num(o.ox, -3000, 3000, 0), oy: num(o.oy, -3000, 3000, 0) };
}
export function validateDoc(x: unknown): Doc | null {
  const o = obj(x); if (!Array.isArray(o.layers) || o.layers.length > 50) return null;
  const layers = o.layers.map(sanLayer).filter((l): l is Layer => !!l); if (!layers.length) return null;
  return { w: Math.round(num(o.w, 64, 4096, 1080)), h: Math.round(num(o.h, 64, 4096, 1080)), bg: sanBg(o.bg), layers };
}
/** Background images are not stored in projects (they can be megabytes); the project keeps its colors. */
export const projectJson = (name: string, doc: Doc) => JSON.stringify({ app: "arofy", type: "design-project", version: 1, name, doc: { ...doc, bg: doc.bg.type === "image" ? { ...doc.bg, type: "solid" } : doc.bg } }, null, 2);
export function parseProject(text: string): { name: string; doc: Doc } | { error: string } {
  if (text.length > 3_000_000) return { error: "File is too large." };
  let j: unknown; try { j = JSON.parse(text.replace(/^\uFEFF/, "")); } catch { return { error: "This isn't valid JSON." }; }
  const o = obj(j), doc = validateDoc(o.doc ?? j); if (!doc) return { error: "No AROFY design project found in this file." };
  return { name: str(o.name, 60).trim() || "Imported project", doc };
}
