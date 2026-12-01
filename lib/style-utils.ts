import { CATEGORIES, STYLES, type Style } from "./transforms";
export const catName = (id: string) => CATEGORIES.find(([i]) => i === id)?.[1] ?? id;
/** Letter-transforming styles only (Symbols and Text Art ignore the input text). */
export const TEXT_STYLES: Style[] = STYLES.filter((s) => s.cat !== "symbols" && s.cat !== "art");
let extra: Style[] = [];
/** Custom styles registered by the UI so every tool can resolve them by id. */
export const setExtraStyles = (s: Style[]) => { extra = s; };
export const allStyles = () => [...TEXT_STYLES, ...extra];
export const styleById = (id: string) => TEXT_STYLES.find((s) => s.id === id) ?? extra.find((s) => s.id === id);
/** Apply a style to each line independently so line breaks are never decorated. */
export const applyStyle = (s: Style | undefined, t: string) => (s ? t.split("\n").map((l) => s.fn(l)).join("\n") : t);
