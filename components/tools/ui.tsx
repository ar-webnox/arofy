"use client";
import { useRef, useState } from "react";
import { Check, Copy, Star } from "lucide-react";
import { recordActivity } from "@/lib/store";

export const inp = "min-h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm";
export const area = `${inp} resize-y py-2 text-base leading-relaxed`;
export const btn = "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-line px-3 text-sm font-medium transition hover:bg-sunk disabled:opacity-40 disabled:hover:bg-transparent";
export const btnP = "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-accent px-4 text-sm font-medium text-accent-fg transition hover:opacity-90 disabled:opacity-40";
export const card = "rounded-xl border border-line bg-surface p-4";

export async function copyText(v: string) {
  try { await navigator.clipboard.writeText(v); return true; } catch {
    try { const a = document.createElement("textarea"); a.value = v; a.style.cssText = "position:fixed;opacity:0"; document.body.append(a); a.select(); const ok = document.execCommand("copy"); a.remove(); return ok; } catch { return false; }
  }
}
export type CopyMeta = { sid: string; name: string; cat: string; input: string };
export function CopyBtn({ value, label = "Copy", primary, disabled, aria, meta }: { value: string; label?: string; primary?: boolean; disabled?: boolean; aria?: string; meta?: CopyMeta }) {
  const [s, setS] = useState<"idle" | "ok" | "err">("idle"), t = useRef<number | undefined>(undefined);
  const click = async () => { const ok = await copyText(value); setS(ok ? "ok" : "err"); if (ok && meta) recordActivity({ ...meta, out: value }); clearTimeout(t.current); t.current = window.setTimeout(() => setS("idle"), 1800); };
  return (
    <button type="button" onClick={click} disabled={disabled || !value} aria-label={aria} className={primary ? btnP : btn}>
      {s === "ok" ? <Check size={14} /> : <Copy size={14} />}{s === "ok" ? "Copied" : s === "err" ? "Copy failed" : label}
      <span role="status" className="sr-only">{s === "ok" ? "Copied to clipboard" : s === "err" ? "Copy failed. Select the text and copy it manually." : ""}</span>
    </button>
  );
}
export function StarBtn({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return <button type="button" onClick={onClick} aria-pressed={on} aria-label={`${on ? "Remove from" : "Save to"} favorites: ${label}`} title={on ? "Saved" : "Save to favorites"} className="grid size-10 shrink-0 place-items-center rounded-lg border border-line transition hover:bg-sunk"><Star size={16} className={on ? "fill-accent text-accent" : "text-muted"} /></button>;
}
export function Toggle({ label, v, on }: { label: string; v: boolean; on: (b: boolean) => void }) {
  return <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" checked={v} onChange={(e) => on(e.target.checked)} className="size-4 accent-[var(--accent)]" />{label}</label>;
}
export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm"><span className="mb-1 block font-medium">{label}</span>{children}</label>;
}

export function downloadText(name: string, content: string, mime = "text/plain;charset=utf-8") {
  const u = URL.createObjectURL(new Blob([content], { type: mime })), a = document.createElement("a");
  a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1500);
}
/** Reads a user-chosen text file safely: UTF-8, BOM stripped, size-limited, binary rejected, line endings normalized. */
export async function readTextFile(f: File, max = 1_000_000): Promise<{ text: string } | { error: string }> {
  if (f.size > max) return { error: `File is larger than ${Math.round(max / 1000)} KB.` };
  try { const t = (await f.text()).replace(/^\uFEFF/, ""); if (t.slice(0, 4000).includes("\u0000")) return { error: "That looks like a binary file, not text." }; return { text: t.replace(/\r\n?/g, "\n") }; } catch { return { error: "Couldn't read that file." }; }
}
export function FileBtn({ label, accept, onText, max }: { label: string; accept: string; onText: (t: string, name: string) => void; max?: number }) {
  const [msg, setMsg] = useState("");
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <label className={`${btn} cursor-pointer focus-within:outline-2 focus-within:outline-accent`}>{label}
        <input type="file" accept={accept} className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; const r = await readTextFile(f, max); if ("error" in r) setMsg(r.error); else { setMsg(""); onText(r.text, f.name); } }} /></label>
      <span role="status" className="text-xs text-red-600 dark:text-red-400">{msg}</span>
    </span>
  );
}
export function TxtIO({ text, setText, name = "arofy-text" }: { text: string; setText: (t: string) => void; name?: string }) {
  return <div className="flex flex-wrap items-center gap-2"><FileBtn label="Import TXT" accept=".txt,text/plain" onText={(t) => setText(t)} /><button type="button" className={btn} disabled={!text} onClick={() => downloadText(`${name}.txt`, text)}>Export TXT</button></div>;
}
/** Two-step destructive action without a popup: first click arms it, second click confirms. */
export function ConfirmBtn({ label, confirmLabel = "Click again to confirm", onConfirm, disabled }: { label: string; confirmLabel?: string; onConfirm: () => void; disabled?: boolean }) {
  const [armed, setArmed] = useState(false), t = useRef<number | undefined>(undefined);
  return <button type="button" disabled={disabled} onClick={() => { if (armed) { clearTimeout(t.current); setArmed(false); onConfirm(); } else { setArmed(true); t.current = window.setTimeout(() => setArmed(false), 4000); } }} className={`${btn} ${armed ? "!border-red-600 !text-red-600 dark:!text-red-400" : ""}`}>{armed ? confirmLabel : label}</button>;
}
export function A11yNote() {
  return <p role="note" className="rounded-lg border border-line bg-sunk/50 px-3 py-2 text-xs text-muted"><strong className="font-medium text-fg">Accessibility:</strong> decorative Unicode can be read letter by letter by screen readers, is often not matched by search and may show as empty boxes on some devices. Use it for short accents, not for important information.</p>;
}
