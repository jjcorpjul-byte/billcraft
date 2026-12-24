# Billcraft: Freelance Invoice & Estimate Studio

A zero-backend, client-side Micro-SaaS web application built with React, TypeScript, and Vite. Designed for low-overhead hosting and straightforward transfer on marketplaces like Flippa.

## Included Features
- **Invoice & Estimate Modes**: Toggle document type with matching labels and dates.
- **Live A4 / Letter Print Preview**: Real-time sheet preview with dedicated `@media print` CSS for clean PDF export via browser print.
- **Multi-Currency Ledger**: Supports USD, EUR, GBP, AUD, CAD, SGD, JPY, and IDR using `Intl.NumberFormat`.
- **Line Item Controls**: Add, duplicate, reorder, and remove items, plus percentage or fixed discounts and custom tax rates.
- **Local Drafts & JSON Portability**: Save drafts in `localStorage`, search saved drafts, export backups as `.json`, and import `.json` files with validation.
- **Light & Dark Themes**: Accessible light and dark workspace themes (while keeping the print sheet paper-white).

## Local Development & Build
```bash
npm install
npm run dev
npm run build
```

## Deployment (Zero Server Cost)
Deploy the `dist/` folder produced by `npm run build` to any static host:
- **Vercel / Netlify / Cloudflare Pages**: Connect your Git repository, set build command to `npm run build`, and output directory to `dist`.

## Flippa Listing & Monetization Checklist
1. **Custom Domain**: Attach a short, brandable `.com` or `.app` domain before listing.
2. **Monetization Options**:
   - **AdSense / Carbon Ads**: Place a non-intrusive ad slot below the studio or in the info section.
   - **Affiliate Links**: Add relevant accounting/banking affiliate links in the Payment Notes or FAQ section (disclose clearly).
   - **Pro Add-on**: Gate custom logo upload or cloud sync behind a Stripe / Lemon Squeezy license key.
3. **Analytics**: Add privacy-friendly analytics (e.g., Plausible or Google Analytics) with `defer` so buyers can verify traffic before bidding.
