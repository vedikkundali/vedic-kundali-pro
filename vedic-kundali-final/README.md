# Vedic Kundali Pro 3.1

Production-ready Vedic birth-chart web app built with Next.js and Swiss Ephemeris.

## What is included

- Lahiri (Chitrapaksha) sidereal calculations
- Swiss Ephemeris planetary positions
- Mean / True Rahu-Ketu
- Worldwide place search with IANA timezone resolution
- DST/ambiguous-time protection
- D1 Rashi + D9 Navamsa
- North Indian + South Indian chart layouts
- Planetary degrees, nakshatra/pada, house, dignity and retrograde
- House lord table and traditional graha drishti
- Vimshottari Mahadasha + current Antardasha
- Basic classical yoga flags with contextual wording
- English / Hindi / Gujarati report UI and PDF
- Server-side PDF generation with bundled Indic fonts
- Input validation and no-store calculation responses
- Responsive UI, keyboard focus states and reduced-motion support
- No AI/API key required for the core calculation engine

## Local development

Requirements: Node.js 20 LTS recommended (18.17+ supported).

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production

```bash
npm install
npm run build
npm start
```

## Deploy on Vercel

1. Push this folder to GitHub.
2. Import the repository into Vercel.
3. Keep the detected framework as **Next.js**.
4. Use Node.js 20.x.
5. Build command: `npm run build`.
6. Deploy.

No environment variable is required for the core app. The place search uses OpenStreetMap Nominatim through the server route.

## Important production notes

- Swiss Ephemeris is dual-licensed (AGPL-3.0 / professional commercial license). Review the Swiss Ephemeris licensing terms before commercial distribution.
- Nominatim is an external public geocoding service. For high-volume commercial traffic, use a compliant hosted geocoder or your own service/cache.
- Birth data is sent to your deployed server for calculation and PDF generation. Add your own privacy policy, retention policy and access controls before collecting sensitive customer data.
- Astrology content is traditional Jyotish interpretation, not scientifically validated or deterministic prediction. Financial, health, legal and other consequential decisions should use qualified professional advice.

## Project structure

- `app/` — Next.js pages and server routes
- `components/` — interactive UI and charts
- `lib/astrology/` — Swiss Ephemeris + Jyotish calculations
- `lib/ai/interpret.js` — deterministic traditional interpretation layer
- `lib/pdf/` — server-side PDF report generation
- `public/fonts/` — Devanagari and Gujarati fonts

## Quality checks

Before publishing, run:

```bash
npm install
npm run build
npm start
```

Then test at minimum:
- a normal Indian birthplace
- a DST-observing birthplace
- a birth time near midnight
- both North and South chart styles
- English, Hindi and Gujarati
- Mean and True Node
- PDF generation
- invalid / missing inputs
