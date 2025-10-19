# HWH Nettsider (React + Vite + TS)

React + Vite + TypeScript med ESLint, Prettier og PostCSS. Innebygd interaktivt «øye» som følger musen og
re-orienteres når du klikker på menyen **Hjem · Prosjekter · Kontakt**. Meny-klikk flytter også øyet på siden og viser en transparent panel-boks.

## Kom i gang
```bash
npm install
npm run dev
# http://localhost:5173
```

## Produksjonsbuild
```bash
npm run build
npm run preview
```
Output: `dist/`

## DigitalOcean App Platform (Static Site)
- Build command: `npm ci && npm run build`
- Output directory: `dist`
- Legg til `NODE_VERSION` env om ønskelig (LTS)

## Struktur
- `src/App.tsx`, `src/components/*` – React-komponenter
- `src/styles/` – reset + hovedstilark
- `public/` – favicon
- `index.html` – Vite HTML‑mal
