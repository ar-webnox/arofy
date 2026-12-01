const g = (s: string) => s.split(" ");
export type SymGroup = { id: string; name: string; kw: string; items: string[] };
export const SYMBOL_GROUPS: SymGroup[] = [
  { id: "hearts", name: "Hearts", kw: "love heart romantic", items: g("♥ ♡ ❤ ❣ ❥ ❦ ❧ ♢ 💗 💖 💕 🤍 💜 🖤") },
  { id: "stars", name: "Stars & sparkles", kw: "star sparkle shine glitter", items: g("★ ☆ ✦ ✧ ✩ ✪ ✫ ✬ ✯ ✰ ✶ ✷ ✸ ❂ ⋆ ✨ ⭐ 🌟") },
  { id: "arrows", name: "Arrows", kw: "arrow direction pointer", items: g("→ ← ↑ ↓ ↔ ↕ ⇒ ⇐ ⇑ ⇓ ➜ ➤ ➔ ↝ ↪ ↩ ⟶ ⤴ ⤵") },
  { id: "flowers", name: "Flowers & nature", kw: "flower leaf plant nature", items: g("✿ ❀ ❁ ❃ ❋ ✾ ⚘ ☘ ❦ ✤ ✥ 🌸 🌷 🌿 🍃") },
  { id: "brackets", name: "Brackets & quotes", kw: "bracket quote parenthesis", items: g("【】 「」 『』 《》 〈〉 ⟦⟧ ⟨⟩ ❮❯ ⦅⦆ ⌈⌉ “” ‘’ «» ‹›") },
  { id: "math", name: "Math", kw: "math plus minus equals infinity", items: g("± × ÷ ≠ ≈ ≤ ≥ ∞ √ ∑ ∏ π ∫ ∂ ∆ ∈ ∀ ∃ ∴ ∵ ∅ ∩ ∪ ⊂ ⊃") },
  { id: "currency", name: "Currency", kw: "money dollar euro price", items: g("$ € £ ¥ ¢ ₹ ₽ ₩ ₪ ₺ ₿ ฿ ₫ ₴ ₦") },
  { id: "music", name: "Music", kw: "music note sound", items: g("♩ ♪ ♫ ♬ ♭ ♮ ♯ 𝄞 🎵 🎶 🎧") },
  { id: "weather", name: "Weather & sky", kw: "sun moon cloud rain snow", items: g("☀ ☁ ☂ ☃ ☄ ☾ ☽ ☼ ❄ ❅ ❆ ⚡ ☔ 🌙 🌈") },
  { id: "gaming", name: "Gaming", kw: "game sword skull chess dice", items: g("⚔ ☠ ♟ ♞ ♛ ♚ ☯ ⚡ ☢ ☣ ✪ ⚀ ⚁ ⚂ ⚃ ⚄ ⚅ 🎮 🕹 🏆 🎯 🛡") },
  { id: "marks", name: "Checks & marks", kw: "check tick cross mark copyright", items: g("✓ ✔ ✗ ✘ ☑ ☒ © ® ™ § ¶ † ‡ № ℗ ° ‰") },
  { id: "tech", name: "Tech & objects", kw: "phone mail scissors plane gear", items: g("✉ ☎ ✆ ⌚ ⌛ ✂ ✈ ⚙ ⌨ ⌂ ☕ ✎ ✏ ⚑ ⚐ ☏") },
  { id: "greek", name: "Greek letters", kw: "greek alpha beta omega", items: g("α β γ δ ε ζ η θ λ μ π σ φ ψ ω Δ Σ Ω") },
  { id: "dividers", name: "Dividers & lines", kw: "divider line separator border", items: ["═══ ✦ ═══", "──── ⋆ ────", "• • • ✦ • • •", "─── ❖ ───", "✧･ﾟ: *✧･ﾟ:*", "~ ✿ ~", "═══◈═══", "▬▬ι═══ﺤ", "━━━━━━━━", "〰〰〰〰"] },
  { id: "aesthetic", name: "Aesthetic combinations", kw: "aesthetic bio cute kawaii", items: ["˚₊‧꒰ა ♡ ໒꒱ ‧₊˚", "⋆｡°✩", "ᵎᵎ ⋆.˚", "𓆩♡𓆪", "·˚ ༘ ₊⋆", "✧˖°", "♡₊˚", "⊹ ࣪ ˖", "ˏˋ ♡ ˎˊ", "₊˚ʚ ᗢ₊˚✧"] },
];
export const searchSymbols = (q: string) => { const s = q.trim().toLowerCase(); return SYMBOL_GROUPS.map((x) => ({ ...x, items: !s || x.name.toLowerCase().includes(s) || x.kw.includes(s) ? x.items : x.items.filter((i) => i.includes(s)) })).filter((x) => x.items.length); };
