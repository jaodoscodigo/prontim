# Prontim

Evolução clínica e prescrição rápida para plantão. Site estático (HTML + JS + JSON), sem backend; os dados do usuário ficam só no `localStorage` do navegador.

## Estrutura
- `index.html` — página
- `assets/css/app.css` (fonte) → `assets/css/styles.css` (Tailwind compilado, é o que o site usa)
- `assets/js/app.js` — lógica
- `data/pathologies.json`, `data/meds.json`, `data/peds.json` — base clínica
- `scripts/validate.mjs` — validador dos dados (lista itens suspeitos)

## Publicar no GitHub Pages
1. Crie o repositório e envie estes arquivos para a branch `main` (raiz).
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)`.
3. O site abre em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

## Desenvolvimento
```
npm install
npm run build:css   # recompile após mudar classes Tailwind
npm run validate    # valida os dados clínicos (exit 1 só em erro estrutural)
npx serve .         # fetch() dos JSONs exige servidor; não abra via file://
```

## Aviso
Ferramenta de apoio; não substitui o julgamento clínico. Revise `node scripts/validate.mjs` antes de publicar novas versões dos dados.
