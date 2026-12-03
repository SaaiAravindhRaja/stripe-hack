<h1 align="center">Astranium</h1>

<p align="center"><img src="docs/banner.svg" alt="Astranium: a glassblower's bowl, a nursery's fern and a miniaturist's footbridge. One terrarium, three local makers." width="100%"></p>

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&amp;logo=react&amp;logoColor=white">
  <img alt="Three.js" src="https://img.shields.io/badge/Three.js-r187-1E3A2B?style=for-the-badge&amp;logo=threedotjs&amp;logoColor=white">
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&amp;logo=vite&amp;logoColor=white">
  <img alt="Checkout with Stripe" src="https://img.shields.io/badge/Checkout-Stripe-635BFF?style=for-the-badge&amp;logo=stripe&amp;logoColor=white">
</p>

<p align="center">
  <b>A terrarium studio where local makers sell as one.</b><br>
  Stripe Community Singapore, Hack the Halls hackathon, December 2026<br>
  <a href="https://youtu.be/CjeBVeGvmmM">Demo video</a> &middot;
  <a href="https://public-apps-sayyidkhan.zocomputer.io/astranium/#studio">Live studio</a> &middot;
  <a href="#payments">Payments</a> &middot;
  <a href="#run-it">Run it</a> &middot;
  <a href="docs/PRD.md">Product brief</a>
</p>

---

Astranium is a terrarium studio for local makers. Describe the terrarium you want, or pick each part yourself, and watch it build in 3D with a price that updates as you go. One order covers the whole piece.

![The Astranium studio: a glass bowl with button fern, slate and a footbridge, the kit options on the right, and the S$60 total](docs/studio.jpg)

## Why we built it

Local makers sell alone. A glassblower sells vessels, a nursery sells plants, a miniature artist sells tiny bridges and lanterns. If you want a custom terrarium, you message three people, pay three times and hope the parts fit. Astranium puts their work in one studio, so you design the piece once and check out once.

## What you can do

| | |
| --- | --- |
| **Walk the forest** | The landing page is a slow camera walk through a photographed terrarium: the glass, the moss, the slate path, the fern, into a dewdrop and back. It plays on its own, and you can scroll it either way. |
| **Design a kit** | In the studio, choose a vessel, planting, ground cover and an optional miniature. The 3D model rotates by drag or arrow keys, and switches between Daylight and Dusk. |
| **Write a prompt** | Type something like "a moss dome with sand" or "make it minimal". The studio understands part names, aliases and styles in the browser, without calling a server. Named parts win over style hints. |
| **Surprise me** | One click makes a complete, different design with its matching price. |
| **Find a plant** | A short quiz asks about the light and temperature where it will sit, and recommends a kit that will survive there. |
| **Buy the kit** | Review the parts and total, then check out. |

## Payments

There are 54 possible kits. By default every kit has a sample SGD price and a clearly labelled demo checkout that collects nothing and places no order.

To sell a kit for real, add the merchant's approved [Stripe Payment Link](https://docs.stripe.com/payment-links) and SGD price to `src/domain/listings.json`, then rebuild:

```json
{
  "bowl-fern-slate": { "url": "https://buy.stripe.com/...", "sgd": 54 },
  "bowl-fern-slate-bridge": { "url": "https://buy.stripe.com/...", "sgd": 60 }
}
```

Add `-bridge` or `-lantern` to the key for a kit with a miniature. Each link must sell that exact configuration. Delivery and fulfilment are handled in the merchant's Stripe account. Only hosted checkout links belong in this public bundle: no keys, and no card details pass through the site.

**Next step: Stripe Connect.** The proposed business model separates the designer from the seller who packs and ships the kit. Both would become connected accounts: one customer payment would fund fulfilment, a recurring designer royalty and a platform fee. Real onboarding, payments and payouts are not built yet. The customer marketplace shows kit choices and a single checkout total; internal allocations are not part of the shopping interface.

## Marketplace concept

The left catalogue contains 12 distinct demo kits with thumbnails rendered from their actual 3D configurations. Search matches design names, descriptions, designers, styles and kit components. Plant, container, style and price filters combine with search; sorting supports featured, price ascending/descending and name. Prices filter and sort against the standard seller’s base kit price. Clearing restores all designs; the selected design stays independent of the filtered results.

Open `#marketplace` from the homepage or studio navigation. Desktop uses a 2:1 layout: browsing takes the left two-thirds and the selected kit occupies a sticky, scrollable panel on the right. The right panel contains the live 3D preview, a read-only list of the selected design’s parts, seller/delivery information and a single checkout total. Marketplace designs are purchased exactly as listed; there are no part customisation controls or selected-kit studio handoff. Smaller screens stack browsing above the selected kit; selecting a design scrolls to its details.

The page is presented from the shopper’s perspective. Designer attribution and seller fulfilment details describe the product; onboarding, payout splits, royalties and business dashboards do not appear. Demo checkout reviews the chosen parts, seller, delivery estimate and total, then explicitly confirms no payment or order was created. The marketplace always uses sample checkout, independently of approved studio Payment Links. The separate Studio remains available from the main navigation for creating custom designs. People, sellers, prices and delivery estimates are fictional; no live shipping or tax calculation is performed. Stripe Connect remains future work.

## Run it

You need Node 20.19+ or 22.12+.

```sh
npm ci
npm run dev      # http://127.0.0.1:5173
npm run check    # tests, then a production build into dist/
```

The public Zo router serves `dist/` at `/astranium/`. Assets use relative paths and pages use hash routes (`#studio`), so any static host works.

## Built with

React 19, Three.js and Vite. The landing is an image-based WebGL scene. The studio model is real-time 3D, with an illustrated fallback when WebGL is unavailable.

| Path | What's in it |
| --- | --- |
| `src/App.jsx` | Pages, routing and the studio layout |
| `src/components/LandingExperience.jsx`, `landingScene.js`, `journeyTour.js`, `journeyPlayback.js` | The forest walk: camera path, autoplay, scrolling and field notes |
| `src/components/TerrariumPreview.jsx`, `KitPreview.jsx` | The 3D studio model and its fallback |
| `src/components/TerrariumQuiz.jsx`, `src/domain/quiz.js` | The plant-finding quiz |
| `src/components/PageTransition.jsx` | The loading screen between pages |
| `src/domain/kit.js`, `model.js` | Kit options, prompt understanding and prices |
| `src/domain/listings.json` | Real Payment Links per kit (empty means demo checkout) |
| `tests/` | Node tests for the kit, prompt model, quiz and walkthrough |
| `docs/PRD.md` | The original discovery brief |

<details>
<summary><b>How the landing walk behaves</b></summary>

- The tour has eight stops on a 20-second loop. Each move eases in, pauses on the detail, and loops back to the clearing without resetting the caption.
- The fern and dewdrop moves push into the detail, then dissolve softly into the next view. The return dives through the forest reflected in the droplet.
- Scrolling, touch and keyboard take over from autoplay at once. Autoplay picks up from the same point 1.2 seconds after you stop.
- The Autoplay toggle sits beside Dusk and Music. It is remembered while you move between pages.
- Manual scrolling wraps around at both ends, and reversing before the wrap cancels it.
- Markers follow the photographed details. Each opens a field note, and the tour pauses while it is open.
- Zoom stays at or below 1.30x on resting views. Only the transitions push closer.
- Music is opt-in.

</details>

<details>
<summary><b>Accessibility and performance</b></summary>

- Reduced motion shows a static opening, keeps Autoplay off and skips loading animations.
- If imagery or WebGL fails, a photographic HTML fallback stays visible.
- Rendering pauses in hidden tabs. Leaving the landing frees its GPU memory. The pixel ratio is capped.
- Page transitions wait for the next page to be ready, but never more than eight seconds. The percentage shows the visual reveal, not bytes downloaded.
- Controls behind the loading screen are inert. Focus moves to the new page's heading. Back and Forward cancel stale transitions.

</details>

## Test it in a browser

1. Open the studio and apply "a moss dome with sand", then change the planting by hand.
2. Rotate the model by dragging, or focus it and use the left and right arrow keys.
3. Check the selections and total, then finish the demo checkout or close it with Escape.
4. Try a narrow screen, and a browser with WebGL off to see the illustrated fallback.

## Credits

Studio textures and panoramas are resized from [Poly Haven](https://polyhaven.com) under CC0. See [`src/assets/materials/SOURCES.md`](src/assets/materials/SOURCES.md). The fern and fittonia leaf maps were drawn for the studio.
