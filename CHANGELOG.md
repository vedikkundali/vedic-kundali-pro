# Changelog

## 3.1.0 — Production hardening

- Fixed missing English Ascendant / Moon labels in the result summary.
- Prevented stale coordinates/timezone when the birthplace text is edited.
- Added server-side request validation for date, time, language, chart style and node type.
- Added birth-name length limits and safer input handling.
- Added protection for ambiguous daylight-saving local times.
- Added OpenStreetMap Nominatim source attribution in the UI.
- Added geocoder query length protection and structured API response.
- Added responsive accessibility focus states and reduced-motion support.
- Added Vercel deployment configuration.
- Expanded production documentation, privacy/licensing notes and launch checklist.

## 3.1.1 — Vercel Node runtime fix
- Pin Vercel/Node runtime to Node.js 20.x for the native Swiss Ephemeris binding.
- Add ESM package metadata and .nvmrc for consistent deployment behavior.
