"use client";
import { useEffect, useRef, useState } from "react";
import { loadFonts, renderDoc, type Doc } from "@/lib/design";
/** Renders a Design Studio document to a small canvas, redrawing once its fonts have loaded. */
export function PresetCanvas({ doc, w = 260, label }: { doc: Doc; w?: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null), [tick, setTick] = useState(0);
  useEffect(() => { let ok = true; loadFonts(doc.layers).then(() => ok && setTick((t) => t + 1)); return () => { ok = false; }; }, [doc]);
  useEffect(() => { const c = ref.current!, s = (w * Math.min(window.devicePixelRatio || 1, 2)) / Math.max(doc.w, doc.h); c.width = Math.round(doc.w * s); c.height = Math.round(doc.h * s); renderDoc(c.getContext("2d")!, doc, null, s); }, [doc, tick, w]);
  return <canvas ref={ref} role="img" aria-label={label} className="block h-auto w-full" />;
}
/** Hand-off to the Design Studio (it reads and clears this once on load). */
export function openInStudio(seed: unknown) { try { sessionStorage.setItem("arofy-open", JSON.stringify(seed)); } catch {} location.assign("/design-studio"); }
