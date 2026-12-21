# YGG Group — Site (preview)

Preview do site institucional da **YGG Group** (`ygg.com.br`), a marca-mãe que
abriga os três braços: **Ygg Forge** (apps sob medida), **Ygg Cloud** (SaaS/MRR)
e **Ygg Flow** (automação & IA).

## Como abrir

É um site estático — basta abrir `index.html` no navegador.

Para evitar restrições de CORS (fontes/CDN) recomenda-se servir localmente:

```bash
# Python
python -m http.server 5173
# Node
npx serve .
```

Depois acesse `http://localhost:5173`.

## Stack

- HTML + CSS (variáveis, sem build) + JavaScript vanilla.
- [GSAP 3.12](https://gsap.com/) + ScrollTrigger (via CDN) para animações.
- Fontes: Archivo Black · Inter · JetBrains Mono (Google Fonts).
- Sem dependências de build / framework.

## Estrutura

```
06. Site/
├── index.html
├── assets/
│   ├── css/styles.css
│   ├── js/hero-canvas.js   # dithering + curva de crescimento + magnetic lens
│   ├── js/main.js          # tema, menu, reveals, contadores, form
│   └── favicon.svg         # símbolo Trinity
├── design-system/MASTER.md # tokens e regras (fonte da verdade)
└── README.md
```

## Skills usadas

- **ui-ux-pro-max** — estrutura de página, UX e checklist de qualidade.
- **frontend-design** — direção de arte e copy.
- **gsap-core / gsap-scrolltrigger** — animações e reveals.
- **mobile-app-ui-design** — versão mobile (menu drawer, alvos de toque, safe areas).

## Decisões de design

Tudo segue o Brand Book v1.0 / Fase 6 / Fase 7 (Notion): minimalismo robusto,
cores chapadas (sem gradiente/sombra), cantos retos, dois territórios
(institucional claro + expressivo escuro no hero), grid técnico com labels mono
(`> SYS.INTEGRATION`) e selo de endosso `> POWERED.BY.YGG` no rodapé.

Acessibilidade: temas claro/escuro, contraste, foco visível, navegação por teclado,
`prefers-reduced-motion` respeitado e alvos de toque ≥ 44px.

> Conteúdo (clientes, números) é ilustrativo para a preview.
