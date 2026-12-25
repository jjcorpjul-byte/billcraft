# Billcraft — Design Direction

## Design Read
Reading this as: Functional Micro-SaaS Studio (Invoice & Estimate Generator) for independent freelancers and small studios, in a Crisp Utilitarian / Ledger-Paper style, dial **ENERGY 2 / RHYTHM 2 / MOTION 1**.

## Identity & Purpose Decisions (R-31)
- **Brand Name (Placeholder):** Billcraft (rendered as crisp typographic wordmark, no invented logo graphic per R-23).
- **Color Palette (R-01, R-29):**
  - Core Light Base: Warm Ledger Paper (`#F7F5F0`) & Crisp Sheet (`#FFFFFF`) — evokes physical accounting paper and reduces glare during long editing sessions.
  - Core Light Ink: Deep Charcoal (`#18181B`) & Muted Slate (`#52525B`) — high contrast (>= 4.5:1) for financial figures and form labels.
  - Core Dark Base: Deep Slate (`#111315`) & Elevated Surface (`#1B1E23`) — comfortable low-light workspace without neon or purple-black defaults.
  - Single Deliberate Accent: Forest Emerald (`#14532D` on light, `#4ADE80` on dark) — signals financial clarity and primary document actions (Print/PDF, Add Line Item).
- **Typography (R-06):**
  - `Plus Jakarta Sans` for readable form controls, labels, and headings, paired with `IBM Plex Mono` (`tabular-nums`) for document numbers, dates, and currency figures so columns align like a physical accounting ledger.
- **Document Accent Customization (Functional):**
  - The workspace keeps one deliberate accent (Forest Emerald), while the invoice sheet itself lets users pick from 4 print-safe ink colors (Forest Emerald, Ink Navy, Terracotta, Charcoal) for their client-facing PDF.
- **Layout & Rhythm (R-05, R-14):**
  - App-first split workspace: Editor panel on the left, live print-ready A4 paper preview on the right (tabs on mobile/tablet). Below the workspace, a compact, asymmetric 2-column capability & privacy overview, plus a product-specific FAQ (covering local storage, PDF printing, and JSON backup).
- **Motion (R-19):**
  - Dial MOTION 1: crisp hover/focus transitions (`150ms ease`) and drawer slide only; zero decorative loops, zero scroll-bounce animations.
- **Shadows, Radius & Glass (R-10, R-11, R-12, R-13):**
  - Zero glassmorphism, zero glow.
  - Sharp-utilitarian radius (`6px` for inputs/buttons, `8px` for cards, `2px` for the physical paper preview sheet).
  - Elevation shadow reserved strictly for the live paper preview sheet and the slide-over Saved Drafts drawer to separate document plane from workspace controls.
