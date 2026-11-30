# Astranium

A minimal terrarium storefront. The landing page opens a separate studio at `#studio`. Describe a vessel, plant and ground cover or choose them directly. Both controls update the same kit, rotatable Three.js model and order summary. The studio recognises local keywords, aliases and style requests such as “make it pretty”, “minimal” and “woodland”. Explicit part names take priority over style suggestions. The original discovery brief is in docs/PRD.md.

## Run

Use Node 20.19+ or 22.12+, then run `npm ci`, `npm run dev` and `npm run check`. Production output is dist/. The public Zo router serves it at /astranium/. Relative assets and hash navigation support the existing static host.

## Landing reveal

The walkthrough adds scroll-driven foreground fronds, light shafts and motes for depth, expanding focal reveals between photographs, and an accessible chapter navigator for revisiting the clearing, moss, fern and dewdrop. Decorative layers settle with scrolling and disappear under reduced motion. Navigation is hidden and inert when the landing controls return. The imagery remains photographic rather than a true 3D fly-through.

Native scroll guides an eased camera into the bowl, across the moss, beneath a fern and into a dewdrop. Overlapping dissolves and subtle camera roll connect the views; an expanding soft aperture reveals the landing through the final drop. Animation settles when scrolling stops. Three original close-up photographs in src/assets/journey supply the interior views. Each has a field note anchored to the pictured detail. The clearing emerges through the drop and the original landing controls return. At the end, the landing frame stays in place: scrolling up retraces the journey, while another downward wheel, swipe or keyboard step wraps to the matching opening frame. The opening boundary also wraps backwards. Native scrolling stays reversible within a cycle; Back to landing remains available. Reduced motion keeps the opening page static. LandingJourney.jsx manages the camera without loading the studio’s Three.js bundle.

The first interior scene holds for a three-stop guided tour: moss, slate path and fern canopy. Scroll steers an eased photographic pan, tilt and zoom, with pauses to read each callout and a leader anchored to the pictured detail. This is a photographic camera effect, not a 3D orbit. Every scene uses the full photograph behind the viewport crop, with camera positions constrained for rotation and screen size so sideways movement cannot expose an empty edge. Interior zoom stays below 1.36× to limit raster enlargement. The opening scene scales only as far as needed to cover the screen while moving towards the bowl, with a small edge allowance; tooltip text is never blurred.

## Checkout

The studio offers three editable landscapes and an optional footbridge or stone lantern. By default all 54 kits use sample SGD prices and an explicitly labelled demo checkout. Completing it collects no information and creates no order. For live sales, add the merchant's approved Stripe Payment Link and matching SGD price for each offered kit to src/domain/listings.json, then rebuild. For example the key for the default kit is bowl-fern-slate and its value has url and sgd fields. Add -bridge or -lantern to the key for a kit with a miniature. Each link must sell that exact configuration. Set delivery options and handle fulfilment in the merchant account. Only hosted checkout links belong in this public bundle.

## Browser checks

Open the studio, apply “a moss dome with sand”, then change planting manually. Rotate by dragging or focus the model and use the left/right arrow keys. Review the selections and total, complete the demo or dismiss it with Escape. Check narrow screens and the illustrated fallback when WebGL is unavailable.
