# nileshterminal.dev

Minimal dark developer portfolio and interactive CLI for **Nilesh H. Thipe**.

## Features
- **3-column editorial monospace layout** inspired by `alexcarpenter.me`
- **Floating frosted socials capsule** inspired by `pixelwrld.co` (morphs open on hover/tap)
- **Live GitHub contribution heatmap** with hover/focus date & contribution count tooltip and latest repositories
- **Horizontal featured projects carousel** + expandable project archive + detail modal
- **Smooth `<details>` timeline accordions**, compact stack list, notes/demos, and printable Resume preview
- **Interactive terminal** (`⌘K` / `Ctrl+K` / `/`) with autocomplete, command history, `neofetch`, `cat <slug>`, and `open <target>`

## Local Development
```bash
npm install
npm run dev
```

## Customization
- Edit profile details, projects, timeline, stack, socials, and notes in `src/data/portfolio.ts`.
- To serve an uploaded PDF resume instead of the built-in printable CV preview, place your file at `public/resume.pdf` and set `resumePath: '/resume.pdf'` in `src/data/portfolio.ts`.

## Deploy to Vercel
1. Push this directory to a GitHub repository.
2. Import the repository on Vercel (Framework Preset: **Vite** — `vercel.json` is already configured).
3. In Vercel Project Settings → **Domains**, add `nileshterminal.dev` and configure the DNS record shown by Vercel.

## Credits
- [Cat following the mouse](https://rive.app/community/files/3920-8202-cat-following-the-mouse/) by `pedroalpera` (CC BY 4.0)
- [Cat Toggle](https://rive.app/marketplace/7544-14519-cat-toggle/) by `Seenu` (CC BY 4.0)
