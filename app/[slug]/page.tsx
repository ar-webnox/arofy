import { notFound } from "next/navigation";
import { LandingTool } from "@/components/tools/landing-tool";
import { ToolShell, toolMeta } from "@/components/tools/shell";
import { LANDING, getLanding } from "@/lib/landing";

export const dynamicParams = false;
export const generateStaticParams = () => LANDING.map((p) => ({ slug: p.slug }));
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const p = getLanding((await params).slug);
  return p ? toolMeta(`${p.title} | AROFY`, p.description, `/${p.slug}`) : {};
}
export default async function Page({ params }: Props) {
  const p = getLanding((await params).slug);
  if (!p) notFound();
  return (
    <ToolShell title={p.h1} intro={p.intro} path={`/${p.slug}`} desc={p.description} about={p.about} faq={p.faq}>
      <LandingTool tool={p.tool} />
    </ToolShell>
  );
}
