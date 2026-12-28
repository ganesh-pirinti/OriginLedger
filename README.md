# OriginLedger — Showdownn concept website

A responsive, luxury-professional website and interactive front-end prototype for the OriginLedger agricultural traceability concept.

## What's inside

- Brand landing page and product story
- Interactive batch explorer with sample tomato, green chilli and banana lots
- Batch history / chain-of-custody timeline
- Illustrative price-path panel
- QR passport that opens the selected batch in the same website
- Create-batch modal and demo handoff actions
- JSON export for the selected batch
- Local browser persistence (new demo records are saved to `localStorage`)
- Vercel-ready static deployment configuration

## Important prototype boundaries

This is a **front-end demonstration**, not a production supply-chain system. Records and sample prices are illustrative. Changes are stored in the current browser only. There is no authentication, API, shared database, real digital signature, verified custody event or blockchain integration. The price path is not market advice or a verified valuation.

Before using real produce data, connect a backend with access controls, event validation, evidence storage, receiver confirmations, audit logging, privacy controls and a documented verification process.

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local URL shown by Vite, typically `http://localhost:5173`.

Check a production build:

```bash
npm run build
npm run preview
```

## Deploy through GitHub + Vercel

1. Extract this ZIP.
2. Create a new GitHub repository.
3. Upload the **contents of the extracted folder** to the repository root. `package.json`, `index.html`, `src/` and `vercel.json` should all be at the top level; avoid putting them inside a second nested `originledger-site/` folder.
4. In Vercel, choose **Add New → Project**, import the GitHub repository, and keep the detected Vite settings. Build command: `npm run build`; output directory: `dist`.
5. Click **Deploy**. Vercel will provide a public `vercel.app` URL. Subsequent pushes to the connected Git branch can trigger redeployment.

No environment variables are required for the current demo.

## Stack

React, Vite, plain CSS, Lucide icons and `qrcode.react`.
