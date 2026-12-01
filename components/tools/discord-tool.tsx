"use client";
import { useMemo, useState } from "react";
import { CopyBtn, Toggle, area, card } from "./ui";
import { StylesTool } from "./styles-tool";

const MD: [string, string, (t: string) => string][] = [["bold", "Bold  **text**", (t) => `**${t}**`], ["italic", "Italic  *text*", (t) => `*${t}*`], ["underline", "Underline  __text__", (t) => `__${t}__`], ["strike", "Strikethrough  ~~text~~", (t) => `~~${t}~~`], ["spoiler", "Spoiler  ||text||", (t) => `||${t}||`], ["code", "Inline code  `text`", (t) => `\`${t}\``], ["quote", "Quote  > text", (t) => t.split("\n").map((l) => `> ${l}`).join("\n")], ["heading", "Heading  # text", (t) => t.split("\n").map((l) => `# ${l}`).join("\n")], ["block", "Code block  ```text```", (t) => "```\n" + t + "\n```"]];
export function DiscordTool() {
  const [text, setText] = useState(""), [on, setOn] = useState<Record<string, boolean>>({ bold: true });
  const out = useMemo(() => { const t = text || "Your message"; const inline = MD.filter(([k]) => on[k] && !["quote", "heading", "block"].includes(k)).reduce((a, [, , f]) => (a.split("\n").map((l) => (l.trim() ? f(l) : l)).join("\n")), t); return MD.filter(([k]) => on[k] && ["quote", "heading", "block"].includes(k)).reduce((a, [, , f]) => f(a), inline); }, [text, on]);
  return (
    <div className="space-y-10">
      <section aria-labelledby="dm-h" className="space-y-4">
        <h2 id="dm-h" className="font-display text-2xl font-semibold tracking-tight">Markdown formatter for messages</h2>
        <label className="block text-sm"><span className="mb-1 block font-medium">Message</span><textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="Type your Discord message…" className={area} /></label>
        <fieldset className="grid gap-x-4 sm:grid-cols-2 lg:grid-cols-3"><legend className="mb-1 text-sm font-medium">Formatting</legend>{MD.map(([k, l]) => <Toggle key={k} label={l} v={!!on[k]} on={(b) => setOn({ ...on, [k]: b })} />)}</fieldset>
        <div className={card}><p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted">Paste into Discord</p><pre className="whitespace-pre-wrap break-words font-mono text-sm">{out}</pre><div className="mt-3"><CopyBtn primary value={out} meta={{ sid: "discord-md", name: "Discord Markdown", cat: "tool", input: text }} /></div></div>
      </section>
      <section aria-labelledby="dn-h" className="space-y-4">
        <h2 id="dn-h" className="font-display text-2xl font-semibold tracking-tight">Unicode fonts for names and About Me</h2>
        <p className="text-muted">Markdown only formats chat messages. For display names use Unicode letters and keep within the limit.</p>
        <StylesTool cats={["bold", "fancy", "cursive", "small", "gothic"]} limit={32} limitLabel="Discord display name: 32 characters (About Me: 190)" />
      </section>
    </div>
  );
}
