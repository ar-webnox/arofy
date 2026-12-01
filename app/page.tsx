import { Header } from "@/components/header";
import { StudioProvider, Hero, Workspace, Popular, Presets } from "@/components/studio";
import { ToolsGrid } from "@/components/tools/tools-grid";
import { HowItWorks, About, Faq, Footer } from "@/components/content";
import { FAQ } from "@/lib/site";

const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };

export default function Home() {
  return (
    <StudioProvider>
      <Header />
      <main>
        <Hero /><Workspace /><Popular /><Presets /><ToolsGrid /><HowItWorks /><About /><Faq />
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
    </StudioProvider>
  );
}
