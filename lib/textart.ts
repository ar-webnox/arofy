export type Art = { id: string; group: string; name: string; fn: (t: string, ch: string) => string };
const lines = (t: string) => t.split("\n"), width = (t: string) => Math.max(...lines(t).map((l) => [...l].length));
const pad = (l: string, w: number) => l + " ".repeat(w - [...l].length);
const frame = (c: string) => (t: string) => { const w = width(t), k = [...c]; return [k[0] + k[1].repeat(w + 2) + k[2], ...lines(t).map((l) => k[3] + " " + pad(l, w) + " " + k[3]), k[4] + k[1].repeat(w + 2) + k[5]].join("\n"); };
const wrap = (a: string, b: string) => (t: string) => lines(t).map((l) => a + l + b).join("\n");
const rule = (d: string) => (t: string) => `${d}\n${t}\n${d}`;

const G: Record<string, string> = { A: ".###.|#...#|#####|#...#|#...#", B: "####.|#...#|####.|#...#|####.", C: ".####|#....|#....|#....|.####", D: "####.|#...#|#...#|#...#|####.", E: "#####|#....|####.|#....|#####", F: "#####|#....|####.|#....|#....", G: ".####|#....|#..##|#...#|.####", H: "#...#|#...#|#####|#...#|#...#", I: "#####|..#..|..#..|..#..|#####", J: "..###|...#.|...#.|#..#.|.##..", K: "#...#|#..#.|###..|#..#.|#...#", L: "#....|#....|#....|#....|#####", M: "#...#|##.##|#.#.#|#...#|#...#", N: "#...#|##..#|#.#.#|#..##|#...#", O: ".###.|#...#|#...#|#...#|.###.", P: "####.|#...#|####.|#....|#....", Q: ".###.|#...#|#.#.#|#..#.|.##.#", R: "####.|#...#|####.|#..#.|#...#", S: ".####|#....|.###.|....#|####.", T: "#####|..#..|..#..|..#..|..#..", U: "#...#|#...#|#...#|#...#|.###.", V: "#...#|#...#|#...#|.#.#.|..#..", W: "#...#|#...#|#.#.#|##.##|#...#", X: "#...#|.#.#.|..#..|.#.#.|#...#", Y: "#...#|.#.#.|..#..|..#..|..#..", Z: "#####|...#.|..#..|.#...|#####",
  0: ".###.|#..##|#.#.#|##..#|.###.", 1: "..#..|.##..|..#..|..#..|.###.", 2: ".###.|#...#|..##.|.#...|#####", 3: "####.|....#|.###.|....#|####.", 4: "#..#.|#..#.|#####|...#.|...#.", 5: "#####|#....|####.|....#|####.", 6: ".###.|#....|####.|#...#|.###.", 7: "#####|...#.|..#..|.#...|.#...", 8: ".###.|#...#|.###.|#...#|.###.", 9: ".###.|#...#|.####|....#|.###.", " ": "...|...|...|...|...", "!": "..#..|..#..|..#..|.....|..#..", "?": ".###.|#...#|..##.|.....|..#..", "-": ".....|.....|#####|.....|.....", ".": ".....|.....|.....|.....|..#..", ":": ".....|..#..|.....|..#..|.....", "#": ".#.#.|#####|.#.#.|#####|.#.#." };
/** 5-row block lettering. Characters without a glyph render as “?” so nothing disappears silently. */
export const BANNER_UNSUPPORTED = (t: string) => [...new Set([...t].filter((c) => c !== "\n" && !G[c.toUpperCase()]))];
export function banner(t: string, ch = "█"): string {
  return lines(t.toUpperCase()).map((l) => { const rows = [0, 1, 2, 3, 4].map((r) => [...l].map((c) => (G[c] ?? G["?"]).split("|")[r].replace(/#/g, ch).replace(/\./g, " ")).join(" ").replace(/\s+$/, "")); return rows.join("\n"); }).join("\n\n");
}
export const ART: Art[] = [
  { id: "banner", group: "Banners", name: "Block banner", fn: (t, ch) => banner(t, ch) },
  { id: "box-double", group: "Boxes", name: "Double box", fn: frame("╔═╗║╚╝") }, { id: "box-round", group: "Boxes", name: "Rounded box", fn: frame("╭─╮│╰╯") }, { id: "box-heavy", group: "Boxes", name: "Heavy box", fn: frame("┏━┓┃┗┛") },
  { id: "box-single", group: "Boxes", name: "Single-line box", fn: frame("┌─┐│└┘") }, { id: "box-dash", group: "Boxes", name: "Dashed box", fn: frame("┌┄┐┆└┘") }, { id: "box-ascii", group: "Boxes", name: "ASCII box", fn: frame("+-+|++") }, { id: "box-star", group: "Boxes", name: "Star box", fn: frame("******") },
  { id: "div-star", group: "Dividers", name: "Star rule", fn: rule("──── ⋆⋅☆⋅⋆ ────") }, { id: "div-dots", group: "Dividers", name: "Dotted stars", fn: rule("★ · . · ★ · . · ★") }, { id: "div-diamond", group: "Dividers", name: "Diamond rule", fn: rule("═══════ ◈ ═══════") },
  { id: "div-wave", group: "Dividers", name: "Wave", fn: rule("〰〰〰〰〰〰〰〰") }, { id: "div-floral", group: "Dividers", name: "Floral rule", fn: rule("❀ ─── ✿ ─── ❀") }, { id: "div-heart", group: "Dividers", name: "Heart rule", fn: rule("♡ ─── ♡ ─── ♡") }, { id: "div-line", group: "Dividers", name: "Long line", fn: rule("━━━━━━━━━━━━━━━━━━━━") },
  { id: "aes-sparkle", group: "Aesthetic", name: "Sparkle line", fn: wrap("˚₊‧꒰ა ", " ໒꒱ ‧₊˚") }, { id: "aes-stars", group: "Aesthetic", name: "Starry", fn: wrap("⋆｡°✩ ", " ✩°｡⋆") }, { id: "aes-shimmer", group: "Aesthetic", name: "Shimmer", fn: wrap("･ﾟ✧ ", " ✧ﾟ･") },
  { id: "aes-heart", group: "Aesthetic", name: "Soft hearts", fn: wrap("₊˚⊹ ♡ ", " ♡ ⊹˚₊") }, { id: "aes-flower", group: "Aesthetic", name: "Flower dash", fn: wrap("❀ ─ ", " ─ ❀") }, { id: "aes-moon", group: "Aesthetic", name: "Moon", fn: wrap("☾ ⋆ ", " ⋆ ☽") },
  { id: "game-swords", group: "Gaming", name: "Crossed swords", fn: wrap("⚔ ", " ⚔") }, { id: "game-skull", group: "Gaming", name: "Skull", fn: wrap("☠ ", " ☠") }, { id: "game-rifle", group: "Gaming", name: "Marksman", fn: wrap("▄︻デ ", " ══━一") },
  { id: "game-bracket", group: "Gaming", name: "Tag brackets", fn: wrap("【", "】") }, { id: "game-crown", group: "Gaming", name: "Crown", fn: wrap("꧁༒ ", " ༒꧂") }, { id: "game-bar", group: "Gaming", name: "Power bar", fn: rule("▬▬ι═══════ﺤ -═══════ι▬▬") },
  { id: "face-hug", group: "Faces", name: "Kaomoji hug", fn: wrap("(っ◔◡◔)っ ♥ ", " ♥") }, { id: "face-bear", group: "Faces", name: "Bear", fn: wrap("ʕ•ᴥ•ʔ ", "") }, { id: "face-shrug", group: "Faces", name: "Shrug", fn: (t) => `${t}\n¯\\_(ツ)_/¯` },
];
export const ART_GROUPS = [...new Set(ART.map((a) => a.group))];
export const BANNER_CHARS = ["█", "▓", "#", "@", "*", "■"];
/** Fully customizable decoration: repeated left/right wrappers plus optional rule lines above and below. */
export function customWrap(t: string, o: { l: string; r: string; rep: number; above: string; below: string }): string {
  const rep = Math.max(1, Math.min(10, Math.round(o.rep) || 1)), body = lines(t).map((x) => o.l.repeat(rep) + x + o.r.repeat(rep)), w = width(body.join("\n")), line = (c: string) => (c ? [...c.repeat(Math.ceil(w / [...c].length) + 1)].slice(0, w).join("") : "");
  return [o.above && line(o.above), ...body, o.below && line(o.below)].filter((x): x is string => typeof x === "string" && x !== "").join("\n");
}
