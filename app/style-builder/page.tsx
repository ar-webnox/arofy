import { ToolShell, toolMeta } from "@/components/tools/shell";
import { studioFontClasses } from "@/lib/studio-fonts";
import { BuilderApp } from "@/components/tools/builder-app";

const title = "Custom Text Style Builder | AROFY";
const desc = "Build your own reusable Unicode text styles: combine alphabets, decorations, wrappers and typography, save them and export or import them as JSON.";
export const metadata = toolMeta(title, desc, "/style-builder");
const faq = [
  ["Can I combine two fancy alphabets?", "No. Each alphabet replaces ordinary letters, so a second one has nothing left to replace. Combine an alphabet with decorations, spacing or wrappers instead."],
  ["Where are my styles stored?", "Only in this browser's local storage. Export JSON from this page or My Workspace to keep a backup."],
] as const;

export default function Page() {
  return (
    <ToolShell title="Custom style builder" intro="Combine alphabets, decorations and wrappers into a style you can save, reuse and share." path="/style-builder" desc={desc} about={{ h: "Make a style once, use it everywhere", p: ["Pick a base alphabet, optionally add a second style, a decoration such as underline, spacing and wrappers around letters or the whole text. Only compatible transformations can combine: two alphabets cannot stack, so the builder warns you.", "Saved styles are stored in your browser and appear in Compare, Batch Styler, Social Creator and the Username Generator. Export them as JSON to back them up or move them to another device and import files safely: every value is validated."] }} faq={faq} fontClass={studioFontClasses}>
      <BuilderApp />
    </ToolShell>
  );
}
