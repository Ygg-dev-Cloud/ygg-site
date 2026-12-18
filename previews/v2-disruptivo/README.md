# YGG — Site v2 "Disruptivo" (Território Expressivo)

Segunda versão do site da **YGG Group**, mais ousada no design — mergulha de
cabeça no **território expressivo** da marca (o "modo músculo" documentado na
Fase 6 do Notion), em vez do território institucional sóbrio da v1 (`../`).

## Direção de arte

Fusão de três referências, todas já ancoradas na identidade da YGG:

- **GUARDBASE / HexaCore** (Behance) — dithering pixelado, monocromático +
  acento elétrico, labels técnicos mono, lista de verbos lateral.
- **Death Stranding 2 (UI)** — HUD escuro slate, cruzetas de canto, leitura de
  telemetria, barras de progresso, "node graph" / plot route, tela de boot
  "system online", varredura (scanline).
- **Yoji Shinkawa** — atmosfera sombria elegante.

Tudo preservando a **essência YGG**: símbolo **Trinity** (3 hexágonos, ápice
azul `#378ADD`), metáfora Yggdrasil (constelação = sistemas integrados),
tipografia **Archivo Black + Inter + JetBrains Mono**, regra "um acento por
peça" (azul) com as cores dos braços (Forge/Cloud/Flow) só na seção deles.

## Destaques

- **Boot overlay** estilo "YGG.OS online" (GSAP), com failsafe — o site nunca
  trava na tela de boot.
- **Hero em canvas** (`hero-dither.js`): grade dithering ascendente (terreno/
  dados) + constelação + linha de crescimento com nós + pacotes viajantes +
  "magnetic lens" no cursor + cruzetas HUD. Respeita `prefers-reduced-motion`
  e só faz hover com ponteiro fino.
- **Os 3 braços reinterpretados como "MODULE SELECT"** — cada braço é um módulo
  HUD com código, glifo, specs e barras (acento próprio).
- **Método como "PLOT ROUTE"** — 4 nós conectados por linha tracejada que se
  desenha no scroll (SVG + GSAP).
- Topbar HUD com relógio ao vivo, marquee técnico, telemetria com contadores.

## Como abrir

Site estático. Sirva localmente para evitar CORS de fontes/CDN:

```bash
python -m http.server 5173    # ou: npx serve .
```

Acesse `http://localhost:5173`. Use `?static` na URL para a versão sem animação
(útil para captura/print).

## Stack

HTML + CSS (variáveis) + JS vanilla · GSAP 3.12 + ScrollTrigger (CDN) ·
Archivo Black / Inter / JetBrains Mono. Sem build.

## Skills usadas

- **ui-ux-pro-max** — estrutura, UX e checklist de acessibilidade.
- **gsap-core / gsap-scrolltrigger** — boot, reveals, node-graph, marquee.
- **mobile-app-ui-design** — versão mobile (drawer, alvos ≥44px, stacking).

> Conteúdo (números, citações, clientes) é ilustrativo para a preview.
