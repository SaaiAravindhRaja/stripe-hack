# Astranium — a little world, made for yours

## Target user and problem
First-time indoor plant owners in small homes want calming greenery that fits their decor, but uncertainty about plant care, room conditions and styling stops them starting. The prototype helps them imagine an approachable terrarium, not diagnose plants.

## Core journey
1. Describe a room using optional keyword hints or select light, temperature and care availability. Applied preferences remain visible and editable.
2. See example matching plants and concise care notes. Unsuitable conditions yield honest no-match guidance. Content is illustrative, not expert-verified.
3. Select a home theme, vessel, planting arrangement and ground accent; see the stylized preview update immediately. Matching plants can also be previewed.
4. Advance a clearly illustrative moss simulation and reset it.
5. Discover fictional plant-shop and workshop options through a local informational enquiry panel. Nothing is sent or booked.

## MVP scope
- Responsive Vite + React static app with plain CSS, four example plants and deterministic preference filtering.
- Local keyword prompt parser (not AI), visible supported hints, and unrecognized-prompt feedback. Explicit selectors are the source of truth after parsing. Negation is not reliably understood; users must review applied preferences.
- Three room palettes, two vessels, three main plant arrangements plus matched moss-only planting, and three ground accents. Styling is independent of suitability.
- Capped 0–8 week simulated moss growth, not a biological forecast.
- Accessible labeled controls, focus indicators, keyboard-operable dialog and descriptive SVG preview.
- No storage, cookies, telemetry, personal-data fields or location collection. Optional room text stays in page memory and is never sent or saved.

## Minimal architecture

- Vite builds a static client bundle; React and React DOM provide the UI.
- React state holds preferences, terrarium options, growth and enquiry state in page memory.
- Plain CSS handles responsive layouts; a React component renders the SVG preview.
- Local JavaScript data and pure functions handle plants, keyword parsing, matching and growth independently of the screen components.
- No backend, database, accounts, browser persistence, router, global state library or paid AI service.
- `npm ci` installs the locked dependencies; `npm run dev` develops; `npm run check` tests/builds; `npm run preview` checks the production output.
- The static `dist/` directory can be hosted separately. Source publication does not imply deployment or independent acceptance.

## Non-goals
Trading, backend, accounts, AR, real payments, checkout, real enquiries, live integrations, external APIs, AI generation, geolocation, horticultural or child/pet safety guarantees, production deployment.

## Revenue hypotheses (not implemented)
Curated terrarium-kit margins, opt-in workshop referral fees, and paid styling consultations could support a future product. Validate demand and partner economics through consented research before collecting leads or adding transactions. No prices or purchase commitments appear in this demo.

## Acceptance criteria
- A user can submit “low light, cool room, low maintenance” or select conditions and receive compatible example recommendations with care notes and applied preferences.
- Direct sun produces no closed-terrarium matches; unknown prompts explain the limitation without inventing matches.
- Theme, vessel, plant and accent changes update the visible preview and its accessible description.
- Growth advances visibly to week 8, stops at the cap and resets to week 0.
- Fictional shop/workshop actions open a dismissible, clearly non-transactional panel with no data-entry or network action.
- Layout adapts to mobile and desktop. Controls are labeled, results announced politely and keyboard focus visible.
- Focused Node model tests and the Vite production build pass. Desktop/mobile browser checks cover the complete journey. README documents installation, development, tests, build and preview.

## Risks and next validation
Plant matching is simplified; require horticultural review before real use. Enclosures need moisture and ventilation checks even when labeled lower maintenance. Prompt negation and biological timelines are intentionally limited. Validate keyboard/screen-reader behavior, mobile layout, contrast and user understanding in a browser before sharing. Publication remains a separate authorized step.
