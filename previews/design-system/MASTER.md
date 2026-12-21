# YGG Group — Design System (Site)

> Fonte da verdade do site institucional `ygg.com.br`. Derivado do Brand Book v1.0,
> Fase 6 (Direção de Arte) e Fase 7 (Sub-marcas) no Notion + skill `ui-ux-pro-max`.

## Marca
YGG Group — marca-mãe guarda-chuva ("Ygg."). Metáfora: **Yggdrasil, a árvore que
conecta os mundos**. DNA = integração e conexão de sistemas. Três braços operacionais:
- ⚒️ **Ygg Forge** — apps sob medida (ticket único, IP do cliente).
- ☁️ **Ygg Cloud** — SaaS / produtos próprios (MRR).
- 🔀 **Ygg Flow** — automações & agentes de IA (implementação + sustentação).

## Paleta (cores chapadas — sem gradiente)
| Token | Hex | Uso |
|-------|-----|-----|
| `--ygg-black` | `#1A1A1A` | Texto / fundo dark |
| `--ygg-blue` | `#1E3A8A` | Acento institucional (marca-mãe) |
| `--ygg-blue-apex` | `#378ADD` | Acento azul no dark |
| `--ygg-purple` | `#5B21B6` | Acento secundário (IA / futurismo) |
| `--ygg-purple-light` | `#8B5CF6` | Roxo no dark |
| `--white` | `#FFFFFF` | Fundo institucional |
| `--gray-100` | `#E8E8E8` | Bordas / superfícies |
| `--gray-500` | `#6B6B6B` | Texto secundário / labels mono |
| Forge | `#B3543A` / `#D67D5F` | Cor-assinatura do braço |
| Cloud | `#378ADD` | Cor-assinatura do braço |
| Flow | `#5B21B6` / `#8B5CF6` | Cor-assinatura do braço |

**Regra de acento:** YGG Blue é exclusivo da marca-mãe. Um acento por seção.

## Tipografia
- **Display / títulos / logo:** Archivo Black (900).
- **Corpo:** Inter (400/500/600/700).
- **Labels técnicos:** JetBrains Mono — MAIÚSCULAS, prefixo `>`, separador `.`
  (ex.: `> SYS.INTEGRATION`, `> POWERED.BY.YGG`).

## Símbolo
Trinity — 3 hexágonos em arranjo de árvore; ápice azul. Sempre com clear space.

## Regras visuais (minimalismo robusto)
- Sem gradiente, sombra pesada, glow ou 3D. Cores chapadas.
- Cantos retos (radius 0–2px). Bordas de 1–2px.
- Dois territórios: **institucional** (claro, muito respiro, azul) +
  **expressivo** (fundo #1A1A1A, HUD / Death Stranding, cruzetas `+` de canto,
  texturas dithering / constelação).
- Grid técnico: cruzetas nos cantos só no território expressivo.

## Texturas tier-1
Grid topográfico · Constelação (pontos conectados = Yggdrasil) · Montanha ASCII · Dithering.
Hero usa **dithering** + linha diagonal ascendente (curva de crescimento) com nós.

## Movimento (GSAP)
- Hero: linha de crescimento desenha base→topo (~2,4s easeOutCubic); nós acendem em
  sequência; respiro do dithering (~3,8s); pacotes viajantes (7s); "magnetic lens" no hover.
- Reveals por ScrollTrigger (fade + y, stagger 30–50ms). Contadores animados.
- `prefers-reduced-motion`: mostra estado estático. Touch: hover só com ponteiro real.

## Acessibilidade (ui-ux-pro-max — CRITICAL)
- Contraste ≥ 4.5:1. Foco visível. Alvos de toque ≥ 44px. `aria-label` em ícones.
- Hierarquia de headings sequencial. Cor nunca é o único indicador.
