# YGG Group — site institucional

Site estático da **YGG Group** e das três sub-marcas, recuperado a partir do
backup local em `03. Identidade Visual / 00. Sistema SubMarcas`.

| Página | Marca | Posicionamento |
|---|---|---|
| `index.html` | YGG Group | A tecnologia que conecta sua empresa |
| `forge.html` | Ygg Forge | Apps sob medida — `#B3543A` |
| `cloud.html` | Ygg Cloud | SaaS // MRR — `#378ADD` |
| `flow.html` | Ygg Flow | Automação // IA — `#8B5CF6` |

## Stack

HTML + CSS + JavaScript vanilla. Sem build, sem framework, sem dependências.
Animações em `<canvas>` puro. Tema claro/escuro persistido em `localStorage`.

## Rodar localmente

```bash
python -m http.server 5173
```

## Publicação

O site é publicado no **Netlify**, conectado a este repositório: cada merge na
branch `main` gera uma nova publicação automaticamente, com HTTPS (Let's
Encrypt) gerenciado pelo Netlify. A configuração fica em `netlify.toml`.

## Estrutura

```
index.html · forge.html · cloud.html · flow.html
_ds/ygg/            design system (tokens de cor/tipografia + fontes woff2)
uploads/            imagens
*.js                animações por página
previews/           rascunhos anteriores (v1 institucional e v2 disruptivo), fora do site publicado
```

## Notas da recuperação

- Nomes de arquivo normalizados e links entre páginas reescritos.
- Fontes convertidas de TTF para WOFF2 (1,4 MB → 504 KB), self-hosted.
- Hero do Flow convertido de PNG para WebP lossless (pixel a pixel idêntico).
- Removido do Flow um painel de edição que dependia de `tweaks-panel.jsx`
  (ausente no backup) e carregava React + Babel por CDN; os valores padrão
  que ele aplicava agora são aplicados por um script simples.
