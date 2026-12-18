# YGG Group — Design System

> Premium, sober, robust brand identity for **YGG Group**, a strategic technology
> consultancy serving corporate C-suite clients.

---

## 1. Company & Product Context

**YGG Group** is a strategic technology consultancy (*consultoria de tecnologia
estratégica*). They deliver custom **software development, systems engineering,
automation, and AI** for corporate enterprise clients. The positioning is
deliberately **premium, sober, and robust** — aimed at executives and decision
makers (C-suite), not developers or startups.

The name comes from **Yggdrasil**, the world-tree of Norse mythology that
connects the nine worlds — a metaphor for **systems integration**: YGG connects
disparate systems, teams, and data into one coherent whole. This is the
conceptual root of the brand mark, "Trinity".

**Tone of the brand:** confident, understated, engineering-grade. Reference
points named by the client: **Stripe, Linear, Vercel** — restrained, flat,
high-contrast, generous whitespace, no decoration for its own sake.

### Surfaces / products represented
There is no existing codebase or Figma — this system is built from the brand
brief and the supplied logo suite. Two primary digital surfaces are defined
here as UI kits:

1. **Marketing website** (`ui_kits/website/`) — the public corporate site:
   hero, services, case studies, AI capability, contact. The primary brand
   expression.
2. **Client portal / dashboard** (`ui_kits/portal/`) — a sober authenticated
   app where enterprise clients track projects, automations, and AI agents.
   Shows the brand applied to dense, functional UI.

### Sources provided
- **Brand brief** (palette, typography, symbol rules, style references) — supplied inline.
- **Logo suite** — 13 SVGs (the "Trinity" mark in many lockups/variants), now in `assets/`.
- No codebase, Figma, or slide decks were provided.

---

## 2. The Trinity Symbol

The mark is **"Trinity"**: three hexagons arranged as a tree — **one apex hexagon
at the top, two base hexagons below**. It reads simultaneously as a tree
(Yggdrasil), a network node, and a hierarchy.

- **Primary version:** apex hexagon **filled YGG Blue**, the two base hexagons in
  **outline** (thin stroke, miter joins, straight corners).
- **Dark mode:** apex filled **apex-blue `#378ADD`**, strokes **white**, on `#1A1A1A`.
- Geometry is **fixed** — always use the supplied SVGs, never redraw the hexagons.

### Logo lockups available (in `assets/`)
| File | Use |
|---|---|
| `ygg-trinity-horizontal-light.svg` / `-dark.svg` | Primary lockup: symbol + "YGG" wordmark. Light = on white, Dark = on `#1A1A1A`. |
| `ygg-trinity-vertical-light.svg` / `-dark.svg` | Stacked lockup for square/centered placements. |
| `ygg-trinity-symbol-light.svg` / `-dark.svg` | Symbol only — app icons, favicons, avatars. |
| `ygg-trinity-apex-solid-black.svg` | Monochrome variant (black apex). For single-color print. |
| `ygg-trinity-duotone-blue.svg` | All-blue variant. |
| `ygg-trinity-trio-branches.svg` | Three connected hexagons (blue/teal/purple) — "branches" concept mark. |
| `ygg-trinity-cyan-tech.svg` | Spread-out teal tech variant. |
| `ygg-trinity-dark-apex-blue.svg` / `-dark-neon.svg` | Dark-surface accent variants. |
| `ygg-trinity-gradient-hierarchy.svg` | Gradient hierarchy study (use sparingly — brand is flat). |

**Default recommendation:** use `horizontal-light` / `horizontal-dark` for most
contexts; `symbol-*` where space is tight. Treat the duotone, cyan, neon, and
gradient variants as *secondary/experimental* — the core brand is flat
blue-apex-on-outline.

### Logo rules
- Always preserve **clear space** ≥ the width of one base hexagon on all sides.
- **Never distort, rotate, recolor** outside the palette, or add effects (glow, shadow, 3D).
- Never set the wordmark in italic or serif. Wordmark is **Archivo Black** only.

---

## 3. CONTENT FUNDAMENTALS

How YGG writes. The voice is **executive, declarative, and quietly confident** —
it earns trust through precision, not hype.

- **Person:** Speaks as **"we"** (the firm) to **"you"** (the client/executive).
  Collective and direct: *"We connect the systems your business already runs."*
- **Casing:** **Sentence case** everywhere — headlines, buttons, nav. Reserve
  ALL-CAPS strictly for small **eyebrow labels** (tracked-out, 12px) and the
  wordmark. Never Title Case Every Word.
- **Sentence length:** Short, load-bearing sentences. Lead with the outcome,
  then the mechanism. *"Ship faster. We automate the work that slows you down."*
- **Vocabulary:** Engineering-grade and concrete — *integration, systems,
  automation, architecture, throughput, reliability, agents*. Avoid buzzword
  slop ("synergy", "disrupt", "ninja", "revolutionary"). When AI is mentioned,
  it's **specific** ("AI agents that triage your support queue"), never vague
  ("AI-powered everything").
- **Numbers & proof:** Quantify when real (*"40% fewer manual steps"*). Never
  invent stats to fill space. One strong proof point beats five weak ones.
- **Emoji:** **Never.** Not in product, marketing, or docs. The brand is sober.
- **Punctuation:** Periods on standalone marketing lines are fine and add weight.
  Em dashes for asides. No exclamation marks.

**Copy examples (house voice):**
- Hero: *"Strategic technology, engineered to connect."*
- Sub: *"We design, build, and integrate the software, automation, and AI that
  move enterprise teams forward."*
- Eyebrow: `SYSTEMS INTEGRATION` · `AI & AUTOMATION` · `WHY YGG`
- CTA: *"Talk to our team"* · *"See how it works"* (sentence case, verb-first)
- Section title: *"Connected systems, fewer moving parts."*

---

## 4. VISUAL FOUNDATIONS

The system is **minimalismo robusto** — robust minimalism. Lots of air, flat
color, high contrast, square corners, hairline structure.

### Color
- **Palette is closed.** Only: YGG Black `#1A1A1A`, YGG Blue `#1E3A8A`, YGG
  Purple `#5B21B6`, White, Light gray `#E8E8E8`, Mid gray `#6B6B6B`. Dark-mode
  apex blue `#378ADD`.
- **Blue is the workhorse accent** (CTAs, links, the filled apex). **Purple is
  used sparingly and intentionally** — it signals **AI / futurism** only.
  Don't scatter purple decoratively.
- **No gradients** as a rule (the `gradient-hierarchy` logo is the lone
  exception, used rarely). Color is **chapada** — flat fills.
- Derived neutral steps (gray-50…900) in `colors_and_type.css` are tuned to be
  harmonious with `#1A1A1A`; use them for borders, fills, secondary text.

### Typography
- **Archivo Black** — display, headlines, the wordmark. Single ultra-heavy
  weight. Tight tracking (`-0.02em`), tight leading. Always **sentence case**.
  **Self-hosted** from `fonts/ArchivoBlack-Regular.ttf`.
- **Inter** (400/500/600/700) — all body copy and interface text.
  **Self-hosted** from `fonts/Inter_18pt-*.ttf` (+ `Inter_24pt-Bold`).
- **JetBrains Mono** — code, technical tokens, data readouts (engineering cue).
  Loaded from Google Fonts CDN.
- Big type/small type contrast is a core device: huge Archivo Black headline,
  calm 16–18px Inter body. Avoid mid-size everything.

### Spacing & layout
- **4px base grid**, scaling to very generous section padding (96–128px vertical
  on marketing). **Respiro** (breathing room) is the signature — when in doubt,
  add space.
- 12-column grid on web, ~1200px max content width, wide outer gutters.
- **Fixed/sticky:** top nav is sticky and hairline-bordered; it goes solid-white
  (or solid-dark) on scroll — no blur-glass unless on imagery.

### Backgrounds & imagery
- Backgrounds are **flat**: white, `#FAFAFA`, or `#1A1A1A`. No textures, no
  patterns, no mesh gradients — *except* the four signature **brand textures**
  (see §4b), which are the sanctioned way to add surface to a hero or cover.
- Imagery, when used, is **cool-toned, desaturated, architectural** — data
  centers, glass towers, abstract structure. Treat photos with a subtle
  duotone/blue grade or keep near-monochrome. Never warm, never stocky-smiley.
- The hexagon/Trinity geometry can appear as a **large, low-contrast outline
  motif** in the corner of dark sections (structural, not glowy).

### Borders, cards & elevation
- **Corners are nearly square** — radius `0–4px` for structural elements, `8px`
  max for soft cards. The brand reads "retangular, robusto".
- **Cards:** white surface, **1px hairline border** (`#E8E8E8`), `4–8px` radius,
  **little or no shadow**. Elevation comes from borders and spacing, not drop
  shadows. Shadows (when used) are soft and low: `0 2px 8px rgba(26,26,26,.08)`.
- **No** rounded-corner-plus-colored-left-border callout cards (an AI-slop
  trope). Callouts use a flat tint fill (`--ygg-blue-tint`) or a top/left
  **hairline rule in the accent color**, not a chunky bar.

### 4b. Signature textures (tier-1)

The brand has **four sanctioned textures**, generated programmatically in the
official palette (`assets/ygg-textures.js` → `window.YGGTextures`). They are the
*only* surface treatments allowed over the flat backgrounds — always low-contrast,
never glowy. Two **territories** govern tone: **Institucional** (calm, corporate)
and **Expressivo** (bold, for covers/divulgação).

1. **Dithering de dados** — diagonal Bayer dot-gradient. *Institucional +
   Expressivo.* Use behind hero text or as a section plane; reads as data density.
2. **Constelação / rede de pontos** — connected point network (Yggdrasil =
   connected systems). *Both territories.* Hero and section backgrounds.
3. **Grid topográfico** — contour lines + corner ticks + mono label. *Expressivo.*
   Lives on dark surfaces and covers.
4. **Montanha ASCII** — character silhouette, dense base → sparse peak.
   *Expressivo.* Bold heroes and outreach pieces.

Call e.g. `YGGTextures.dither(canvasEl, {dark:true})`,
`YGGTextures.constellation(el)`, `YGGTextures.topo(el, {dark:true})`, or
`YGGTextures.asciiMountain({cols,rows})` (returns text for a `<pre>`).

### 4c. Isometric illustrations (tier-1)

Six conceptual illustrations on one shared visual ruler: **thin-line isometric**
(true 2:1, 30°), **monochromatic + a single blue accent** each. Generated as SVG
by `assets/ygg-isometric.js` → `window.YGGIso`; the stroke is `non-scaling`, so
line weight is identical across all six at any size. Stroke = black (light) /
white (dark); accent = `#1E3A8A` (light) / `#378ADD` (dark).

1. **Integração de sistemas** — módulos com encaixe/plugue (accent = connector).
2. **Automação de fluxo** — esteira + braço robô (accent = garra).
3. **Arquitetura de software** — camadas empilhadas (accent = camada de topo).
4. **Inteligência artificial** — chip/processador (accent = núcleo).
5. **Dados / analytics** — skyline de blocos (accent = bloco mais alto).
6. **Segurança / robustez** — `BUNKER.A`, pirâmide escalonada concêntrica (accent = ápice).

Usage: `el.innerHTML = YGGIso.render('ai', { dark:true })`. Names in
`YGGIso.NAMES`. Keep the ruler intact — never mix line weights or change the
30° angle when adding scenes.

### 4d. Technical grid & territories

**Technical grid** — an optional framing system, mostly for the *Expressivo*
territory. Three pieces: **mono labels** (JetBrains Mono, uppercase, format
`> SYS.INTEGRATION`), **corner crosses** (`+`) at the composition corners, and
**decorative coordinates** (`ELEV Δ 240m // 47.42°N`). Use sparingly as a
blueprint-style scaffold; never let it compete with the message.

**Two territories** govern how much of the system you deploy:
- **Institucional (sóbrio)** — website, propostas, docs, C-suite. Light base,
  Trinity, blue as the accent, lots of respiro. Heavy art only at punctual moments.
- **Expressivo (ousado)** — social, portfólio, divulgação. Dark grounds, ASCII,
  technical grid, strong textures. *The bridge between the two is the symbol +
  typography* — they stay constant across both.

**Accent rule (both territories):** **one accent per piece**, only blue
`#1E3A8A` or purple `#5B21B6` — never both in the same piece. Purple stays
reserved for AI / automation.

### Motion
- Restrained and quick. **Fades and short transl(4–8px) slide-ups**, `120–360ms`,
  ease-out (`cubic-bezier(.22,1,.36,1)`). **No bounce, no spring, no glow pulse,
  no parallax theatrics.** Motion confirms, it doesn't perform.

### States
- **Hover:** primary buttons **darken** (`#1E3A8A → #182E6E`); links gain
  underline or shift to accent; cards lift to a subtle shadow + border darkens.
  Ghost/secondary buttons fill with a faint gray.
- **Press:** color darkens further (`#122356`) and element nudges down ~1px (no
  scale-shrink wobble).
- **Focus:** 2px **apex-blue `#378ADD`** outline with 2px offset — visible,
  accessible, on-brand.
- **Disabled:** `--fg-3` text, `--bg-3` fill, no border emphasis.

### Transparency & blur
- Used **only** over imagery (e.g. a sticky nav over a hero photo gets a slight
  backdrop-blur + dark scrim). On flat color, surfaces are **opaque**. No
  frosted-glass-everywhere.

---

## 5. ICONOGRAPHY

See the **Iconography** section below — fully documented in
[§7](#7-iconography-detail).

---

## 6. Index / Manifest

Root files:
- **`README.md`** — this file. Brand context, content + visual foundations, iconography.
- **`colors_and_type.css`** — all design tokens (color, type, spacing, radii, shadow, motion) as CSS variables + semantic type classes. Import this in every artifact.
- **`SKILL.md`** — Agent-Skill wrapper so this system works as a downloadable Claude skill.
- **`assets/`** — the Trinity logo suite (13 SVGs), brand imagery/icons,
  **`ygg-textures.js`** (four tier-1 textures), and **`ygg-isometric.js`**
  (six tier-1 isometric illustrations).
- **`preview/`** — small HTML specimen cards that populate the Design System tab.
- **`ui_kits/website/`** — marketing website UI kit (`index.html` + JSX components + README).
- **`ui_kits/portal/`** — client portal/dashboard UI kit (`index.html` + JSX components + README).
- **`slides/`** — *not yet created.* No slide template or deck was provided. Branded 16:9 slide templates are a recommended next step (see the note to the user) — natural for a consultancy pitching C-suite.

---

## 7. Iconography (detail)

The brand needs a **thin-stroke, straight-cornered, outline** icon set — to
echo the hexagon mark (miter joins, no rounded caps, geometric).

- **System:** **Lucide** (https://lucide.dev) is the chosen set — open-source,
  consistent **1.5–2px stroke**, square/miter feel, huge coverage. It is loaded
  **from CDN** in the UI kits (`lucide@latest`), so no icon files are committed.
  *This is a substitution* (no bespoke icon set was provided) — flagged to the
  user. If YGG later commissions a custom set, swap it here.
- **Stroke weight:** keep Lucide at **1.75px** to match the logo's thin strokes.
  Color icons in `--fg-1` (black) or `--fg-2` (mid gray); accent icons in
  `--ygg-blue`. Never multicolor an icon.
- **No emoji. No unicode glyph icons.** The Trinity hexagon may be used as a
  bespoke bullet/marker via the `symbol-*` SVG.
- **Brand SVGs** (in `assets/`) are the *only* hand-authored vectors — used for
  the logo and the hexagon motif. Do not invent new SVG illustrations; use real
  imagery or Lucide icons instead.

---

*Built as a living system. See the Design System tab for visual specimens.*
