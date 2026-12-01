import { ToolShell, toolMeta } from "@/components/tools/shell";
import { studioFontClasses } from "@/lib/studio-fonts";
import { WorkspaceApp } from "@/components/tools/workspace-app";

const title = "My Workspace | AROFY";
const desc = "Your recent styles, copied results, custom styles, design projects and favorite presets, with export, import and clear controls. Stored only in your browser.";
export const metadata = { ...toolMeta(title, desc, "/workspace"), robots: { index: false, follow: false } };
const faq = [
  ["Is my data sent anywhere?", "No. All of it stays in your browser's local storage."],
  ["How do I move my data to another device?", "Export everything as JSON here, then import the file on the other device."],
] as const;

export default function Page() {
  return (
    <ToolShell title="My workspace" intro="Everything you have used and saved, with full control over your data." path="/workspace" desc={desc} about={{ h: "Private by design", p: ["AROFY keeps your history, custom styles, projects and favorites in your browser's local storage. Nothing is uploaded or tied to an account.", "Use the controls on this page to export a backup, import one on another device, turn off activity tracking or erase individual data sets. Clearing your browser data also removes everything stored here."] }} faq={faq} fontClass={studioFontClasses}>
      <WorkspaceApp />
    </ToolShell>
  );
}
