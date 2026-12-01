"use client";
import type { LandingTool as Cfg } from "@/lib/landing";
import { CONVERT_GROUPS, CONVERT_TOOLS } from "@/lib/convert";
import { SocialApp } from "./social-app";
import { StylesTool } from "./styles-tool";
import { DiscordTool } from "./discord-tool";
import { SymbolsTool } from "./symbols-tool";
import { ArtTool } from "./art-tool";
import { CounterApp } from "./counter-app";
import { TextToolsApp } from "./text-tools-app";

export function LandingTool({ tool }: { tool: Cfg }) {
  switch (tool.kind) {
    case "styles": return <StylesTool cats={tool.cats} limit={tool.limit} limitLabel={tool.limitLabel} />;
    case "social": return <SocialApp only={tool.only} />;
    case "discord": return <DiscordTool />;
    case "symbols": return <SymbolsTool />;
    case "art": return <ArtTool />;
    case "converter": return <TextToolsApp tools={CONVERT_TOOLS} groups={CONVERT_GROUPS} />;
    case "counter": return <CounterApp />;
  }
}
