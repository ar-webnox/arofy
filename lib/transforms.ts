/** Support level: how widely fonts cover the characters this style produces. */
export type Support = "wide" | "good" | "limited";
export type Style = { id: string; name: string; cat: string; fn: (t: string) => string; groups?: string[]; note?: string; kw?: string; support?: Support };

/** Legacy categories (kept: other tools, hashes and saved data refer to them). */
export const CATEGORIES = [
  ["all", "All Styles"], ["fancy", "Fancy"], ["cursive", "Cursive"], ["bold", "Bold"], ["italic", "Italic"], ["gothic", "Gothic"],
  ["small", "Small Text"], ["bubble", "Bubble Text"], ["mono", "Monospace"], ["super", "Superscript"], ["sub", "Subscript"],
  ["glitch", "Glitch"], ["decorative", "Decorative"], ["other", "Other"], ["symbols", "Symbols"], ["art", "Text Art"],
] as const;
/** The organization shown on the homepage. A style can belong to several groups. */
export const GROUPS = [
  ["all", "All Styles"], ["math", "Mathematical"], ["script", "Script & Cursive"], ["gothic", "Gothic & Fraktur"], ["sans", "Sans-Serif"], ["mono", "Monospace"],
  ["enclosed", "Circled & Enclosed"], ["supsub", "Superscript & Subscript"], ["lines", "Lines & Marks"], ["other", "Other Typography"], ["symbols", "Symbols"], ["art", "Text Art"],
] as const;
export const LEGACY_CAT_GROUP: Record<string, string> = { fancy: "math", cursive: "script", bold: "math", italic: "math", gothic: "gothic", small: "other", bubble: "enclosed", mono: "mono", super: "supsub", sub: "supsub", glitch: "lines", decorative: "lines", other: "other", symbols: "symbols", art: "art" };
export const groupName = (id: string) => GROUPS.find(([i]) => i === id)?.[1] ?? id;

// ------------------------------------------------------------------ engine
const UP = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", LO = "abcdefghijklmnopqrstuvwxyz";
/** Grapheme clusters, so emoji sequences and letters with combining marks are never split. */
export const graphemes = (t: string): string[] => (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(t), (x) => x.segment) : [...t]);
/** Maps whole code points through a table; anything not in the table is returned untouched. */
const KEYCAP = /([0-9#*]\uFE0F?\u20E3)/;
/** Keycap emoji (1️⃣ #️⃣ *️⃣) contain a plain digit; they are passed through whole so the emoji is never broken. */
const skipKeycaps = (fn: (part: string) => string) => (t: string) => t.split(KEYCAP).map((p, i) => (i % 2 ? p : fn(p))).join("");
const mapper = (m: Map<string, string>) => skipKeycaps((t) => { let o = ""; for (const c of t) o += m.get(c) ?? c; return o; });
type Spec = { U?: number; L?: number; D?: number; dg?: string; fold?: boolean; ex?: Record<string, string> };
/** Block-based alphabet: consecutive Unicode ranges for A–Z, a–z and 0–9, plus the holes Unicode filled elsewhere. */
const alphabet = (s: Spec) => {
  const m = new Map<string, string>(), ch = (n: number) => String.fromCodePoint(n);
  for (let i = 0; i < 26; i++) { if (s.U !== undefined) m.set(UP[i], ch(s.U + i)); if (s.L !== undefined) m.set(LO[i], ch(s.L + i)); else if (s.fold && s.U !== undefined) m.set(LO[i], ch(s.U + i)); }
  if (s.D !== undefined) for (let i = 0; i < 10; i++) m.set(String(i), ch(s.D + i));
  if (s.dg) [...s.dg].forEach((c, i) => m.set(String(i), c));
  for (const [k, v] of Object.entries(s.ex ?? {})) m.set(k, v);
  return mapper(m);
};
/** Table alphabet for partial sets (small caps, super/subscript): ASCII letters only, so other scripts are never case-folded. */
const table = (lower: string, o: { upper?: string; digits?: string; extra?: Record<string, string> } = {}) => {
  const m = new Map<string, string>();
  [...lower].forEach((c, i) => { m.set(LO[i], c); if (!o.upper) m.set(UP[i], c); });
  if (o.upper) [...o.upper].forEach((c, i) => m.set(UP[i], c));
  if (o.digits) [...o.digits].forEach((c, i) => m.set(String(i), c));
  for (const [k, v] of Object.entries(o.extra ?? {})) m.set(k, v);
  return mapper(m);
};
/** Applies a per-line transform while preserving every line break (LF and CRLF) exactly. */
const lines = (fn: (l: string) => string) => (t: string) => t.split(/(\r?\n)/).map((p, i) => (i % 2 ? p : fn(p))).join("");
const wrapLines = (a: string, b: string) => lines((l) => (l.trim() ? `${a}${l}${b}` : l));
/** Combining marks go only on Latin/Greek/Cyrillic letters, digits and Unicode's styled-letter blocks; Arabic, Urdu, Indic, CJK and emoji are left untouched. */
const MARKABLE = /^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}0-9\u{1D400}-\u{1D7FF}\u2070-\u209F\u2100-\u214F\u2460-\u24FF\u{1F100}-\u{1F1FF}]/u;
const markable = (g: string) => MARKABLE.test(g) && !/[\uFE0F\u20E3]/.test(g);
const marks = (pick: (k: number) => string) => lines((l) => { let k = 0; return graphemes(l).map((g) => (markable(g) ? g + pick(k++) : g)).join(""); });
const GM = [..."̖̗̘̙̜̝̞̟̠̤̥̦̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼̍̎̄̅̿̑̆̐͒͗͑̇̈̊͂̓̈́͊͋͌̃̂̌͐̀́̋̏̒̓̔̽̉̾͛͆"];
export const GLITCH_MARKS = GM;
const glitch = (n: number) => marks((k) => Array.from({ length: n }, (_, j) => GM[(k * (3 + 2 * j) + j * 7) % GM.length]).join(""));

const FLIP = new Map(Object.entries({ a: "ɐ", b: "q", c: "ɔ", d: "p", e: "ǝ", f: "ɟ", g: "ƃ", h: "ɥ", i: "ᴉ", j: "ɾ", k: "ʞ", l: "l", m: "ɯ", n: "u", p: "d", q: "b", r: "ɹ", t: "ʇ", u: "n", v: "ʌ", w: "ʍ", y: "ʎ",
  A: "∀", B: "ᗺ", C: "Ɔ", D: "ᗡ", E: "Ǝ", F: "Ⅎ", G: "⅁", J: "ſ", K: "Ʞ", L: "⅂", M: "W", P: "Ԁ", Q: "Ό", R: "ᴚ", T: "⊥", U: "∩", V: "Λ", W: "M", Y: "⅄",
  1: "Ɩ", 2: "ᄅ", 3: "Ɛ", 4: "ㄣ", 5: "ϛ", 6: "9", 7: "ㄥ", 9: "6", ".": "˙", ",": "'", "'": ",", '"': "„", "?": "¿", "!": "¡", "(": ")", ")": "(", "[": "]", "]": "[", "{": "}", "}": "{", "<": ">", ">": "<", "&": "⅋", _: "‾", ";": "⸵" }));
const flip = lines((l) => graphemes(l).reverse().map((g) => FLIP.get(g) ?? g).join(""));

const dots = (s: string) => String.fromCodePoint(0x2800 + [...s].reduce((a, d) => a | (1 << (+d - 1)), 0));
const BL: Record<string, string> = { a: "1", b: "12", c: "14", d: "145", e: "15", f: "124", g: "1245", h: "125", i: "24", j: "245", k: "13", l: "123", m: "134", n: "1345", o: "135", p: "1234", q: "12345", r: "1235", s: "234", t: "2345", u: "136", v: "1236", w: "2456", x: "1346", y: "13456", z: "1356" };
const BP: Record<string, string> = { ".": "256", ",": "2", ";": "23", ":": "25", "!": "235", "?": "236", "'": "3", "-": "36", "(": "2356", ")": "2356" };
/** English Grade-1 Braille: capital sign ⠠ before capitals, number sign ⠼ before a run of digits. */
const braille = lines(skipKeycaps((l) => { let o = "", num = false; for (const c of l) { const lc = c.toLowerCase(); if (/[A-Za-z]/.test(c)) { if (c !== lc) o += dots("6"); o += dots(BL[lc]); num = false; } else if (/[0-9]/.test(c)) { if (!num) o += dots("3456"); o += dots(BL["abcdefghij"[(+c + 9) % 10]]); num = true; } else { num = false; o += BP[c] ? dots(BP[c]) : c; } } return o; }));

const frame = (t: string) => { const ls = t.split(/\r?\n/), w = Math.max(...ls.map((l) => graphemes(l).length)), pad = (l: string) => l + " ".repeat(w - graphemes(l).length); return [`╔${"═".repeat(w + 2)}╗`, ...ls.map((l) => `║ ${pad(l)} ║`), `╚${"═".repeat(w + 2)}╝`].join("\n"); };
const sym = (s: string) => () => s;
const fullwidth = skipKeycaps((t) => { let o = ""; for (const c of t) { const k = c.codePointAt(0)!; o += c === " " ? "\u3000" : k > 32 && k < 127 ? String.fromCodePoint(k + 0xfee0) : c; } return o; });

const BOLD_DIGITS = 0x1d7ce;
const S = (id: string, name: string, cat: string, groups: string[], fn: (t: string) => string, o: { note?: string; kw?: string; support?: Support } = {}): Style => ({ id, name, cat, groups, fn, ...o });
const NO_DIGITS = "Unicode has no digit forms for this style, so numbers stay plain.";
const LL = "Some letters use the Letterlike Symbols block (";
export const DECORATIONS: [string, string, string, string][] = [["strike", "Strikethrough", "\u0336", "strike cross out line through"], ["under", "Underline", "\u0332", "underscore line below"], ["dunder", "Double Underline", "\u0333", "double line below"], ["over", "Overline", "\u0305", "line above overbar"], ["shortstrike", "Short Strikethrough", "\u0335", "short bar strike"], ["slash", "Slash Through", "\u0338", "diagonal slash"], ["tilde", "Tilde Strikethrough", "\u0334", "wavy strike tilde overlay"], ["wavy", "Wavy Underline", "\u0330", "squiggle tilde below"], ["dotted", "Dotted Underline", "\u0324", "dots below"]];
const MARKS_NOTE = "Combining marks are added to Latin, Greek and Cyrillic letters and digits only. Other scripts and emoji are left untouched so they are not corrupted.";

export const STYLES: Style[] = [
  S("bold", "Bold Serif", "bold", ["math"], alphabet({ U: 0x1d400, L: 0x1d41a, D: BOLD_DIGITS }), { kw: "mathematical bold strong heavy" }),
  S("italic", "Italic Serif", "italic", ["math"], alphabet({ U: 0x1d434, L: 0x1d44e, ex: { h: "ℎ" } }), { note: `No italic digits exist, so numbers stay plain. The italic h is a reserved gap in Unicode and uses the Planck constant sign ℎ.`, kw: "mathematical italic slanted oblique" }),
  S("bitalic", "Bold Italic", "italic", ["math"], alphabet({ U: 0x1d468, L: 0x1d482 }), { note: NO_DIGITS, kw: "mathematical bold italic slanted" }),
  S("double", "Double-Struck", "fancy", ["math"], alphabet({ U: 0x1d538, L: 0x1d552, D: 0x1d7d8, ex: { C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" } }), { note: `${LL}ℂ ℍ ℕ ℙ ℚ ℝ ℤ).`, kw: "mathematical double struck outline hollow blackboard" }),
  S("script", "Script", "cursive", ["math", "script"], alphabet({ U: 0x1d49c, L: 0x1d4b6, ex: { B: "ℬ", E: "ℰ", F: "ℱ", H: "ℋ", I: "ℐ", L: "ℒ", M: "ℳ", R: "ℛ", e: "ℯ", g: "ℊ", o: "ℴ" } }), { note: `No script digits exist. ${LL}ℬ ℰ ℱ ℋ ℐ ℒ ℳ ℛ ℯ ℊ ℴ).`, kw: "mathematical script cursive handwriting calligraphy roundhand" }),
  S("bscript", "Bold Script", "cursive", ["math", "script"], alphabet({ U: 0x1d4d0, L: 0x1d4ea }), { note: NO_DIGITS, kw: "mathematical bold script cursive handwriting calligraphy" }),
  S("fraktur", "Fraktur", "gothic", ["math", "gothic"], alphabet({ U: 0x1d504, L: 0x1d51e, ex: { C: "ℭ", H: "ℌ", I: "ℑ", R: "ℜ", Z: "ℨ" } }), { note: `No Fraktur digits exist. ${LL}ℭ ℌ ℑ ℜ ℨ).`, kw: "mathematical fraktur gothic blackletter old english medieval" }),
  S("bfraktur", "Bold Fraktur", "gothic", ["math", "gothic"], alphabet({ U: 0x1d56c, L: 0x1d586 }), { note: NO_DIGITS, kw: "mathematical bold fraktur gothic blackletter old english medieval" }),
  S("sans", "Sans-Serif", "fancy", ["math", "sans"], alphabet({ U: 0x1d5a0, L: 0x1d5ba, D: 0x1d7e2 }), { kw: "mathematical sans serif modern clean" }),
  S("sbold", "Bold Sans", "bold", ["math", "sans"], alphabet({ U: 0x1d5d4, L: 0x1d5ee, D: 0x1d7ec }), { kw: "mathematical sans serif bold strong" }),
  S("sitalic", "Italic Sans", "italic", ["math", "sans"], alphabet({ U: 0x1d608, L: 0x1d622 }), { note: NO_DIGITS, kw: "mathematical sans serif italic slanted" }),
  S("sbitalic", "Bold Italic Sans", "italic", ["math", "sans"], alphabet({ U: 0x1d63c, L: 0x1d656 }), { note: NO_DIGITS, kw: "mathematical sans serif bold italic slanted" }),
  S("mono", "Monospace", "mono", ["math", "mono"], alphabet({ U: 0x1d670, L: 0x1d68a, D: 0x1d7f6 }), { kw: "mathematical monospace typewriter code fixed width" }),
  S("full", "Fullwidth", "mono", ["mono"], fullwidth, { kw: "wide vaporwave aesthetic fullwidth east asian", note: "Includes punctuation and spaces become ideographic spaces." }),
  S("bubble", "Circled Letters", "bubble", ["enclosed"], alphabet({ U: 0x24b6, L: 0x24d0, dg: "⓪①②③④⑤⑥⑦⑧⑨" }), { kw: "bubble circled circle round enclosed" }),
  S("negcircled", "Negative Circled", "bubble", ["enclosed"], alphabet({ U: 0x1f150, fold: true, dg: "⓿❶❷❸❹❺❻❼❽❾" }), { support: "limited", note: "One alphabet only: lowercase letters use the capital forms.", kw: "negative circled black circle filled dark" }),
  S("parenthesized", "Parenthesized", "bubble", ["enclosed"], alphabet({ U: 0x1f110, L: 0x249c, dg: "0⑴⑵⑶⑷⑸⑹⑺⑻⑼" }), { support: "limited", note: "Unicode has no parenthesized zero, so 0 stays plain.", kw: "parenthesized parentheses brackets round" }),
  S("squared", "Squared", "bubble", ["enclosed"], alphabet({ U: 0x1f130, fold: true }), { support: "limited", note: "One alphabet only (capital forms). No squared digits exist.", kw: "squared boxed square enclosed" }),
  S("negsquared", "Negative Squared", "bubble", ["enclosed"], alphabet({ U: 0x1f170, fold: true }), { support: "limited", note: "One alphabet only (capital forms). A, B, O and P may appear as emoji on some platforms.", kw: "negative squared black square filled boxed" }),
  S("smallcaps", "Small Caps", "small", ["other"], table("ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ"), { note: "Unicode has no small capital Q or X: Q uses ǫ as a stand-in and X stays a lowercase x. Digits are unchanged.", kw: "small capitals tiny caps" }),
  S("super", "Superscript", "super", ["supsub"], table("ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖqʳˢᵗᵘᵛʷˣʸᶻ", { digits: "⁰¹²³⁴⁵⁶⁷⁸⁹", extra: { "+": "⁺", "-": "⁻", "=": "⁼", "(": "⁽", ")": "⁾" } }), { note: "Capitals become lowercase superscript letters (see Superscript Capitals). Unicode has no superscript q, so q stays plain.", kw: "superscript tiny raised exponent small" }),
  S("supercaps", "Superscript Capitals", "super", ["supsub"], table("ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖqʳˢᵗᵘᵛʷˣʸᶻ", { upper: "ᴬᴮᶜᴰᴱᶠᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾQᴿˢᵀᵁⱽᵂˣʸᶻ", digits: "⁰¹²³⁴⁵⁶⁷⁸⁹", extra: { "+": "⁺", "-": "⁻", "=": "⁼", "(": "⁽", ")": "⁾" } }), { support: "limited", note: "Unicode has no superscript capitals for C, F, S, X, Y, Z (lowercase superscript is used) and none for Q (stays plain).", kw: "superscript capitals uppercase raised" }),
  S("sub", "Subscript", "sub", ["supsub"], table("ₐbcdₑfgₕᵢⱼₖₗₘₙₒₚqᵣₛₜᵤᵥwₓyz", { digits: "₀₁₂₃₄₅₆₇₈₉", extra: { "+": "₊", "-": "₋", "=": "₌", "(": "₍", ")": "₎" } }), { note: "Unicode only has subscript forms for a e h i j k l m n o p r s t u v x. Other letters stay plain.", kw: "subscript lowered chemistry formula small" }),
  S("upside", "Upside Down", "other", ["other"], flip, { support: "limited", note: "Reverses each line so it reads upside down. Characters with no turned form (and other scripts) stay as typed.", kw: "flipped inverted reversed turned mirror" }),
  S("canadian", "Syllabics Look-alike", "other", ["other"], table("ᗩᗷᑕᗪᗴᖴᘜᕼᓰᒍᛕᒪᗰᑎᗝᑭᑫᖇᔕ丅ᑌᐯᗯ᙭Yᘔ"), { support: "limited", note: "Looks like capitals but uses letters from several other scripts (Canadian Syllabics, Runic, CJK). Y and digits stay plain. Screen readers read them as those scripts.", kw: "canadian aboriginal syllabics lookalike gaming username cool" }),
  S("cjk", "CJK Look-alike", "other", ["other"], table("丹乃匚刀乇下厶卄工丁长乚从ん口尸Ǫ尺丂ㄒ凵リ山乂丫乙"), { note: "Looks like capitals but uses Chinese, Japanese and Bopomofo characters. Digits stay plain. Screen readers read them as those languages.", kw: "asian chinese japanese kanji lookalike gaming username cool" }),
  S("braille", "Braille", "other", ["other"], braille, { note: "English Grade-1 Braille patterns (⠠ capital sign, ⠼ number sign). For display only: not a substitute for real Braille output.", kw: "braille dots tactile blind pattern" }),
  ...DECORATIONS.map(([id, name, m, kw]) => S(id, name, "decorative", ["lines"], marks(() => m), { note: MARKS_NOTE, kw })),
  S("glitch", "Glitch", "glitch", ["lines"], glitch(3), { note: MARKS_NOTE, kw: "glitch zalgo corrupted creepy distorted" }),
  S("glitchlight", "Light Glitch", "glitch", ["lines"], glitch(1), { note: MARKS_NOTE, kw: "glitch light subtle distorted" }),
  S("zalgo", "Zalgo", "glitch", ["lines"], glitch(6), { note: `${MARKS_NOTE} Stacked marks can overflow lines and be clipped by some apps.`, kw: "zalgo heavy creepy cursed corrupted" }),
  S("sparkle", "Sparkles", "decorative", ["other"], wrapLines("✦ ", " ✦"), { kw: "sparkles stars wrapper decorated" }),
  S("bracket", "Brackets", "decorative", ["other"], wrapLines("【", "】"), { kw: "brackets wrapper japanese" }),
  S("stars", "Stars", "symbols", ["symbols"], sym("★ ☆ ✦ ✧ ✪ ✯ ❂")), S("hearts", "Hearts", "symbols", ["symbols"], sym("♥ ♡ ❤ ❣ ❥ ❦ ❧")),
  S("arrows", "Arrows", "symbols", ["symbols"], sym("→ ← ↑ ↓ ⇒ ⇐ ➜ ➤ ↝")), S("marks", "Marks", "symbols", ["symbols"], sym("✓ ✔ ✗ ✘ © ® ™ § ¶ ∞")),
  S("flourish", "Flourish", "art", ["art"], wrapLines("꧁ ", " ꧂")), S("kaomoji", "Kaomoji", "art", ["art"], wrapLines("(っ◔◡◔)っ ♥ ", " ♥")),
  S("box", "Box Frame", "art", ["art"], frame, { note: "Lines up in a monospaced font." }), S("divider", "Divider", "art", ["art"], (t) => `──── ⋆⋅☆⋅⋆ ────\n${t}\n──── ⋆⋅☆⋅⋆ ────`),
];
/** Styles that actually transform the input text (excludes the static Symbols and Text Art entries). */
export const isTextStyle = (s: Style) => s.cat !== "symbols" && s.cat !== "art";
/** Search: every typed word must appear in the style's name, group names, legacy category or keywords. */
export const matchStyle = (s: Style, q: string) => {
  const hay = `${s.name} ${(s.groups ?? []).map(groupName).join(" ")} ${CATEGORIES.find(([c]) => c === s.cat)?.[1] ?? ""} ${s.kw ?? ""}`.toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((t) => hay.includes(t));
};
export const POPULAR = ["bscript", "bold", "bubble", "fraktur", "smallcaps", "glitch"];
export const PRESETS = [
  { label: "Elegant bio", text: "Slow mornings & good coffee", cat: "cursive" },
  { label: "Bold headline", text: "Launch day", cat: "bold" },
  { label: "Gamer tag", text: "NightOwl", cat: "gothic" },
  { label: "Playful note", text: "Hello friend", cat: "bubble" },
];
