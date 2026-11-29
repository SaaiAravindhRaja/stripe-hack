# Astranium

Initial PRD and repository setup checkpoint. The app implementation is being built separately; run and validation instructions below apply once its source is delivered. This checkpoint does not represent a completed or tested app.

A browser-local terrarium discovery and customization prototype. The approved repository was empty; this uses dependency-free HTML, CSS, ES modules and inline SVG. No install, build step, secrets or third-party assets required.

## Run
Requires Python 3; Node.js 20+ for checks.
```sh
npm start
# Open http://127.0.0.1:8000
```
Alternatively: `python3 -m http.server 8000 --bind 127.0.0.1`. Use HTTP rather than opening index.html directly (ES modules). Stop with Ctrl+C.

## Validate
```sh
npm test
npm run check
```
Tests use Node's built-in runner and real model functions, without dependencies or mocks.

Manual browser checklist:
1. Submit “low light, cool room, low maintenance”; check applied preferences and care notes. Try direct sun for no matches and an unknown prompt for fallback guidance.
2. Change all themes, vessels, planting arrangements and ground accents. Preview a matched plant.
3. Advance to week 8, check the cap and reset.
4. Open each mock enquiry; close by Escape, button and backdrop. Check focus returns to its trigger.
5. Review at 360px and desktop widths, keyboard-only, and reduced motion.

## Demo boundaries
Care recommendations and growth are illustrative, **not expert-verified**. No plant-safety guarantee. Shop/workshop names are fictional; actions display local information only. No messages, purchases, accounts, storage, analytics, location or live integrations. Do not enter personal information in the optional prompt. State disappears on reload. Customization is decorative and independent of suitability matching.

See [the PRD](docs/PRD.md). Publication and deployment require separate authorization.
