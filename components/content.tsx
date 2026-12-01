import { FAQ, SITE } from "@/lib/site";
import { SEO_LINKS, TOOL_LINKS } from "@/lib/nav";

const STEPS = [["Type your text", "Enter a word, a bio or a whole caption in the workspace."], ["Pick a style", "Browse fifteen categories and watch every style update live."], ["Copy and paste", "One click copies real Unicode text that works in most apps."]];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-h" className="border-y border-line bg-sunk/50 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="how-h" className="font-display text-3xl font-semibold tracking-tight">How it works</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="rounded-xl border border-line bg-surface p-6">
              <span className="font-display text-3xl text-accent">0{i + 1}</span>
              <h3 className="mt-3 text-lg font-semibold">{t}</h3><p className="mt-1 text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" aria-labelledby="about-h" className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h2 id="about-h" className="font-display text-3xl font-semibold tracking-tight">About the {SITE.name} font generator</h2>
      <div className="mt-4 space-y-4 text-muted leading-relaxed">
        <p>A fancy text generator replaces ordinary letters with look-alike characters from the Unicode standard. Because the result is plain text, it can be pasted into Instagram bios, Discord names, X posts, messages and documents without installing a font.</p>
        <p>{SITE.name} groups styles into cursive, bold, italic, gothic, bubble, monospace, small text, superscript, subscript, glitch, decorative, symbols and text art, so you can find the right tone quickly.</p>
        <h3 className="pt-2 text-lg font-semibold text-fg">Tips for good-looking results</h3>
        <p>Keep styled text short, pair it with plain text for readability and preview it on the platform you are posting to.</p>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section aria-labelledby="faq-h" className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
      <h2 id="faq-h" className="font-display text-3xl font-semibold tracking-tight">Frequently asked questions</h2>
      <div className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between font-medium">{q}<span aria-hidden className="text-muted transition group-open:rotate-45">+</span></summary>
            <p className="mt-3 text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Footer() {
  const col = "mt-3 space-y-1 text-sm text-muted [&_a]:inline-block [&_a]:py-1 [&_a:hover]:text-fg";
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div><p className="font-display text-xl font-semibold">{SITE.name}</p><p className="mt-2 max-w-xs text-sm text-muted">{SITE.tagline}</p></div>
        <nav aria-label="Tools"><p className="text-sm font-semibold">Tools</p><ul className={col}>{TOOL_LINKS.map((t) => <li key={t.href}><a href={t.href}>{t.title}</a></li>)}</ul></nav>
        <nav aria-label="Text generators"><p className="text-sm font-semibold">Text generators</p><ul className={col}>{SEO_LINKS.slice(0, 5).map((t) => <li key={t.href}><a href={t.href}>{t.title}</a></li>)}</ul></nav>
        <nav aria-label="More generators"><p className="text-sm font-semibold">Symbols &amp; converters</p><ul className={col}>{SEO_LINKS.slice(5).map((t) => <li key={t.href}><a href={t.href}>{t.title}</a></li>)}<li><a href="/#about">About AROFY</a></li><li><a href="#top">Back to top</a></li></ul></nav>
      </div>
      <p className="border-t border-line px-4 py-5 text-center text-sm text-muted">© {new Date().getFullYear()} {SITE.name}. Your text stays in your browser.</p>
    </footer>
  );
}
