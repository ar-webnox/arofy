import type { Res, Tool } from "./text-tools";
const L = (t: string) => t.split(/\r?\n/);
const words = (l: string) => l.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2").match(/[\p{L}\p{N}]+/gu) ?? [];
const cap = (w: string) => { const c = [...w.toLowerCase()]; c[0] = c[0].toUpperCase(); return c.join(""); };
const T = (id: string, name: string, group: string, desc: string, kw: string, run: Tool["run"], opts?: Tool["opts"]): Tool => ({ id, name, group, desc, kw, run, opts });
const caseTool = (id: string, name: string, desc: string, kw: string, fn: (w: string[]) => string) => T(id, name, "Programming case", desc, kw, (t) => ({ out: L(t).map((l) => fn(words(l))).join("\n") }));
const MODE = [{ id: "mode", label: "Direction", type: "select" as const, def: "encode", choices: [["encode", "Encode"], ["decode", "Decode"]] as [string, string][] }];
const enc = new TextEncoder(), dec = new TextDecoder("utf-8", { fatal: true });
const fail = (note: string): Res => ({ out: "", note });
const toBin = (b: Uint8Array) => { let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return s; };
const bytesOf = (parts: string[], radix: number) => { const b = new Uint8Array(parts.length); for (let i = 0; i < parts.length; i++) { const n = parseInt(parts[i], radix); if (Number.isNaN(n) || n > 255) return null; b[i] = n; } return b; };
const text = (b: Uint8Array | null): Res => { if (!b) return fail("That isn't valid input for this format."); try { return { out: dec.decode(b) }; } catch { return fail("The decoded bytes aren't valid UTF-8 text."); } };
const MORSE: Record<string, string> = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..", 0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.", ".": ".-.-.-", ",": "--..--", "?": "..--..", "!": "-.-.--", "/": "-..-.", "@": ".--.-.", "-": "-....-" };
const UNMORSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
const ENT: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export const CONVERT_TOOLS: Tool[] = [
  T("plain", "Fancy text to plain text", "Unicode", "Turn styled Unicode (bold, script, circled, full-width…) back into normal letters.", "normalize plain unfancy remove style undo", (t, o) => { const n = t.normalize("NFKC"), out = o.marks ? n.replace(/[\u0300-\u036f]/g, "") : n; return { out, note: out === t ? "Nothing to convert: the text is already plain or uses characters with no plain equivalent (such as small caps)." : undefined }; }, [{ id: "marks", label: "Remove decorative combining marks (underline, strike, glitch)", type: "bool", def: true }]),
  caseTool("camel", "camelCase", "Join words with each one after the first capitalized.", "camel case programming variable", (w) => w.map((x, i) => (i ? cap(x) : x.toLowerCase())).join("")),
  caseTool("pascal", "PascalCase", "Join words with every word capitalized.", "pascal case class name", (w) => w.map(cap).join("")),
  caseTool("snake", "snake_case", "Lowercase words joined by underscores.", "snake case underscore", (w) => w.join("_").toLowerCase()),
  caseTool("kebab", "kebab-case", "Lowercase words joined by hyphens.", "kebab case hyphen css", (w) => w.join("-").toLowerCase()),
  caseTool("constant", "CONSTANT_CASE", "Uppercase words joined by underscores.", "constant screaming snake env", (w) => w.join("_").toUpperCase()),
  caseTool("dot", "dot.case", "Lowercase words joined by dots.", "dot case namespace", (w) => w.join(".").toLowerCase()),
  T("base64", "Base64", "Encoding", "Encode or decode Base64 (UTF-8 safe).", "base64 encode decode", (t, o) => { if (o.mode === "encode") return { out: btoa(toBin(enc.encode(t))) }; try { const s = atob(t.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/")); return text(Uint8Array.from(s, (c) => c.charCodeAt(0))); } catch { return fail("That isn't valid Base64."); } }, MODE),
  T("url", "URL encoding", "Encoding", "Percent-encode or decode text for URLs.", "url percent encode decode uri", (t, o) => { try { return { out: o.mode === "encode" ? encodeURIComponent(t) : decodeURIComponent(t) }; } catch { return fail("That isn't valid percent-encoding."); } }, MODE),
  T("binary", "Binary", "Encoding", "Convert text to 8-bit binary and back.", "binary bits 01 encode decode", (t, o) => o.mode === "encode" ? { out: [...enc.encode(t)].map((b) => b.toString(2).padStart(8, "0")).join(" ") } : text(t.trim() && /^[01\s]+$/.test(t) ? bytesOf(t.trim().split(/\s+/), 2) : null), MODE),
  T("hex", "Hexadecimal", "Encoding", "Convert text to hex bytes and back.", "hex hexadecimal encode decode", (t, o) => { if (o.mode === "encode") return { out: [...enc.encode(t)].map((b) => b.toString(16).padStart(2, "0")).join(" ") }; const h = t.replace(/0x|[\s,]/gi, ""); return text(h && h.length % 2 === 0 && /^[0-9a-f]+$/i.test(h) ? bytesOf(h.match(/../g)!, 16) : null); }, MODE),
  T("morse", "Morse code", "Encoding", "Encode or decode Morse. Characters with no Morse equivalent are kept as typed.", "morse code dots dashes", (t, o) => o.mode === "encode" ? { out: L(t).map((l) => l.split(/\s+/).filter(Boolean).map((w) => [...w].map((c) => MORSE[c.toUpperCase()] ?? c).join(" ")).join(" / ")).join("\n") } : { out: L(t).map((l) => l.trim().split(/\s*\/\s*/).map((w) => w.split(/\s+/).filter(Boolean).map((c) => UNMORSE[c] ?? c).join("")).join(" ")).join("\n") }, MODE),
  T("rot13", "ROT13", "Encoding", "Rotate Latin letters by 13 places. Applying it twice restores the text.", "rot13 caesar cipher", (t) => ({ out: t.replace(/[a-z]/gi, (c) => String.fromCharCode((c <= "Z" ? 65 : 97) + ((c.charCodeAt(0) - (c <= "Z" ? 65 : 97) + 13) % 26))) })),
  T("html", "HTML entities", "Encoding", "Escape or unescape &, <, >, quotes.", "html entities escape unescape", (t, o) => ({ out: o.mode === "encode" ? t.replace(/[&<>"']/g, (c) => ENT[c]) : t.replace(/&(amp|lt|gt|quot|#39|apos);|&#(\d+);|&#x([0-9a-f]+);/gi, (m, n, d, h) => (n ? ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", apos: "'" } as Record<string, string>)[n.toLowerCase()] : String.fromCodePoint(d ? +d : parseInt(h, 16)))) }), MODE),
];
export const CONVERT_GROUPS = [...new Set(CONVERT_TOOLS.map((t) => t.group))];
