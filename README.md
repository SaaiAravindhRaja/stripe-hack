# Astranium

A minimal browser-local terrarium discovery and customisation app built with Vite, React and plain CSS. Match example plants to room conditions, customise an SVG terrarium, advance illustrative moss growth and explore fictional shop/workshop enquiries.

## Develop

Use Node.js 20.19+ or 22.12+ (Node 24 is supported).

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. `npm start` runs the same development server. Both development and preview bind to loopback by default.

## Check and build

```sh
npm test
npm run build
npm run preview
```

`npm run check` runs the domain tests and production build together. The tests use Node's built-in runner. Production output is the static `dist/` directory; no application server is required. Relative asset paths support hosting at a subpath. The production build includes a content security policy that blocks external connections; development uses Vite's normal local hot reload.

## Structure

- `src/App.jsx`: React interface and in-memory state for preferences, customisation, growth and enquiries.
- `src/components/TerrariumPreview.jsx`: declarative SVG preview.
- `src/domain/model.js`: local example plant data, keyword parsing, matching and growth rules.
- `src/styles.css`: responsive plain CSS.
- `tests/model.test.js`: independent tests for matching, prompts, growth boundaries and preview descriptions.
- `docs/PRD.md`: product scope and acceptance criteria.

React and React DOM are the runtime dependencies. Vite and its official React plugin are development dependencies. No router, state library, UI framework, backend, database or paid AI service is required. Selections reset on reload; no browser storage is used.

## Browser checklist

1. Apply “low light, cool room, low maintenance” and check the selections, moss recommendation and care notes.
2. Select direct sun for honest no-match guidance; apply an unknown prompt for fallback feedback.
3. Preview a matched plant; change all themes, vessels, planting styles and ground accents.
4. Advance growth to week 8, check the cap, then reset.
5. Open each mock enquiry; close by Escape, button and backdrop and check focus returns to the trigger.
6. Check desktop and phone widths, keyboard navigation and reduced motion.

## Demo boundaries

Plant content is illustrative and not expert-verified. Matching and growth are simplified; there is no plant-safety guarantee. Optional room text is processed locally with keyword rules, not an AI service. Do not enter personal information. Shops/workshops are fictional and nothing is sent, booked or paid. No accounts, cookies, analytics, location access, external assets or live integrations.

The owner authorised the Vite + React migration and GitHub source push. Hosting/deployment remains a separate step.

Tooling references: [Vite guide](https://vite.dev/guide/) and [React setup](https://react.dev/learn/creating-a-react-app).
