# Project guidance

## Product and interface

- Write user-facing copy in Italian. Keep it plain, specific, and short.
- Prefer clear actions and accurate status messages over slogans, encouragement, or generic descriptions of the product.
- Remove copy when the surrounding heading, control, or page already explains it. Do not add a footer or helper sentence just to fill space.
- Avoid motivational phrases, repeated explanations, ornamental Japanese text, and decorative icons that do not help someone use the app.
- Keep instructions that affect a choice, explain a control, or clarify data handling.
- Reuse the existing colors, type, spacing, and components. Keep layouts usable on mobile.

## Project

- This is a personal Japanese study app built with React and Vite. Lesson notes live in `lezioni/`; card content and lesson metadata live in `study-data.js`.
- Progress is stored in browser `localStorage`. Do not add a backend, account flow, or external service without an explicit request.
- `npm run build` creates the production site. `npm run test:e2e` runs the Playwright desktop and mobile journey checks.
