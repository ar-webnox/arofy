import { ToolShell, toolMeta } from "@/components/tools/shell";
import { studioFontClasses } from "@/lib/studio-fonts";
import { CompareApp } from "@/components/tools/compare-app";

const title = "Compare Text Styles Side by Side | AROFY";
const desc = "Enter one text and compare many Unicode styles and Design Studio presets side by side. Copy a result, pick a favorite and get related style suggestions.";
export const metadata = toolMeta(title, desc, "/compare");
const faq = [
  ["What is the difference between a style and a preset?", "A style swaps letters for other Unicode characters and copies as text. A preset is a designed image with fonts, colors and effects."],
  ["Can I compare my own styles?", "Yes. Custom styles saved in the Style Builder appear in the style list automatically."],
] as const;

export default function Page() {
  return (
    <ToolShell title="Compare text styles" intro="One text, many styles. Pick your favorite and copy it." path="/compare" desc={desc} about={{ h: "Choose with your eyes", p: ["Compare up to twelve Unicode styles and six visual typography presets for the same text. Copy any result, mark your preferred one and add related styles the tool suggests from the same family.", "Unicode styles are plain text you can paste anywhere, while presets are rendered designs you can open in the Design Studio or download as PNG. Export the whole comparison as a TXT file to share with a team or client."] }} faq={faq} fontClass={studioFontClasses}>
      <CompareApp />
    </ToolShell>
  );
}
