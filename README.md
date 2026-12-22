# nileshterminal.dev

Minimal personal portfolio and interactive terminal for **Nilesh H. Thipe** — BCA student in Nagpur exploring AI agents, backend systems, and cloud security.

## Features
- **4-tab frosted navigation** (`Home · Projects · Activity · About`) with sliding GPU `clip-path` pill tabs, keyboard `←`/`→`, and URL hash sync
- **Light & Dark themes** (`#f7f7f4` warm porcelain & `#09090b` obsidian) switched via a Rive **Cat Toggle** paired with a native View Transitions circular reveal
- **Animated cat mascots**: cohesive animated SVG cats on `Home` (sleeping), `Projects` (sitting), and `Activity` (typing at a laptop), plus a **Rive cursor-tracking cat** on `About` with a transparent theme-matched fur shader
- **Looping typewriter header** (`>_ nileshterminal.dev`) with a 4-second pause before re-typing
- **Floating frosted socials capsule** inspired by `pixelwrld.co` (hover on desktop, tap with `X` close on touch/narrow viewports)
- **Clean 2-column project grid**: 2 featured builds on `Home` and all 6 latest hackathon builds on `Projects` with a detail modal
- **Live GitHub contribution heatmap** (`github-contributions-api.jogruber.de`) with pixel-clamped tooltip, mobile inline readout, longest streak, and recently pushed repositories
- **Verified About & printable Resume**: education timeline, expandable highlight accordions, community/industrial visits, **`Certifications (6)`** separated from **`Participation & workshops (4)`**, notes/demos, and print-to-PDF resume preview
- **Interactive terminal** (`⌘K` / `Ctrl+K` / `/`): keyboard-only on desktop (touch chips on mobile) with `gh`, `projects`, `ls [-a|-l|-la]`, `cd`, `pwd`, `tree`, `cat`, `grep`, `find`, `man`, `neofetch`, `theme`, `goto`, `resume`, `Tab` autocomplete, history, and `↑`/`↓`/`j`/`k`/`Enter` picker menus

## Local Development
```bash
npm install
npm run dev
```

Build and preview production output:
```bash
npm run build
npm run preview
```

## Customization
- Edit profile info, headline, projects, education, highlights, events, certifications, participation certificates, stack, socials, and notes in `src/data/portfolio.ts`.
- To serve a custom PDF instead of the built-in printable preview, place it at `public/resume.pdf` and set `resumePath: '/resume.pdf'` in `src/data/portfolio.ts`.
- Replace `public/cat.riv` or `public/cat-toggle.riv` to swap the Rive animations.

## Deploy to Vercel
1. Push `main` to `https://github.com/nilesh0199/portfolio`.
2. Import the repository on Vercel (Framework Preset: **Vite** — `vercel.json` is already configured).
3. In Vercel Project Settings → **Domains**, add `nileshterminal.dev` and configure the DNS record shown by Vercel.

## Credits
- [Cat following the mouse](https://rive.app/community/files/3920-8202-cat-following-the-mouse/) by `pedroalpera` (CC BY 4.0)
- [Cat Toggle](https://rive.app/marketplace/7544-14519-cat-toggle/) by `Seenu` (CC BY 4.0)
