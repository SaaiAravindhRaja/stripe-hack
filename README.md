# Astranium

A minimal terrarium storefront. The landing page opens a separate studio at `#studio`. Describe a vessel, plant and ground cover or choose them directly. Both controls update the same kit, rotatable Three.js model and order summary. The studio recognises local keywords, aliases and style requests such as “make it pretty”, “minimal” and “woodland”. Explicit part names take priority over style suggestions. The original discovery brief is in docs/PRD.md.

## Run

Use Node 20.19+ or 22.12+, then run `npm ci`, `npm run dev` and `npm run check`. Production output is dist/. The public Zo router serves it at /astranium/. Relative assets and hash navigation support the existing static host.

## 3D landing

The landing uses a full-screen Three.js terrarium in a misty woodland. Native scrolling drives an eased camera orbit, a close-up of the plants and a return to the full specimen. Four short passages accompany the camera journey, with studio and plant-selection links available throughout. Back to the clearing resets the view.

The landing and studio share the textured terrarium geometry in src/components/terrariumScene.js. The landing renderer loads asynchronously and animates fern movement, condensation, wildlife and drifting particles at up to 30 frames per second. Dusk changes the lighting. Music starts only through its control. Rendering pauses in hidden tabs and disposes its resources when leaving the landing.

Portrait screens place the terrarium above the copy. Reduced motion presents a static camera with direct access to the studio. The existing terrarium photograph appears while loading and remains available if WebGL or the scene module fails. The studio retains its illustrated fallback and keyboard rotation controls.

## Checkout

The studio offers three editable landscapes and an optional footbridge or stone lantern. By default all 54 kits use sample SGD prices and an explicitly labelled demo checkout. Completing it collects no information and creates no order. For live sales, add the merchant's approved Stripe Payment Link and matching SGD price for each offered kit to src/domain/listings.json, then rebuild. For example the key for the default kit is bowl-fern-slate and its value has url and sgd fields. Add -bridge or -lantern to the key for a kit with a miniature. Each link must sell that exact configuration. Set delivery options and handle fulfilment in the merchant account. Only hosted checkout links belong in this public bundle.

## Browser checks

Open the studio, apply “a moss dome with sand”, then change planting manually. Rotate by dragging or focus the model and use the left/right arrow keys. Review the selections and total, complete the demo or dismiss it with Escape. Check narrow screens and the illustrated fallback when WebGL is unavailable.
