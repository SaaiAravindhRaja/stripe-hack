# Astranium

A minimal terrarium storefront. The landing page opens a separate studio at `#studio`. Describe a vessel, plant and ground cover or choose them directly. Both controls update the same kit, rotatable Three.js model and order summary. The studio recognises local keywords, aliases and style requests such as “make it pretty”, “minimal” and “woodland”. Explicit part names take priority over style suggestions. The original discovery brief is in docs/PRD.md.

## Run

Use Node 20.19+ or 22.12+, then run `npm ci`, `npm run dev` and `npm run check`. Production output is dist/. The public Zo router serves it at /astranium/. Relative assets and hash navigation support the existing static host.

## Immersive landing

The landing uses the original forest, glass terrarium and macro photographs in an image-based WebGL composition. The subject, backdrop and mist move at different depths in response to the pointer. The eight-stop walkthrough approaches the glass, descends to the moss, follows the slate path, looks up into the fern, moves beneath the canopy and into a dewdrop, then returns to the clearing. A 72-second timeline automatically follows eased camera moves with pauses at each detail, then loops from the clearing. The fern and dewdrop transitions first push into the outgoing detail, then use a soft focus dissolve while the incoming camera continues forward. Each of these moves takes six seconds. The return spends eight seconds diving into the forest reflected inside the droplet: a feathered lens reveal brings in the clearing, then the camera pulls back to its exact opening pose. The opening copy returns before the timeline wraps, avoiding a caption reset at the loop boundary. A refractive aperture connects the initial clearing and glass views. The camera movement is constrained to the photographic layers; the freely orbitable 3D model is available in the studio.

The walkthrough autoplays and also supports native scrolling in both directions, including touch and keyboard scrolling. Scrolling takes control of the same timeline. Autoplay resumes from that position 1.2 seconds after scrolling stops. The native scroll position follows playback, keeping direction changes continuous. Interior markers track the corresponding photographed detail as the camera pans and zooms. Each marker opens a field note with a visual observation, also accessible from the text panel. Opening a field note pauses the camera timeline until the note closes. Hidden tabs pause the timeline too. Camera positions are bounded to the image edges and interior resting views stay at or below 1.30×, with brief macro transition pushes up to 2.8× and a 5.8× dive through the droplet reflection. Studio and plant-selection links remain available throughout. Dusk blends the original evening imagery and cools the interior scenes. Music remains opt-in.

The renderer loads asynchronously, caps its pixel ratio and renders at up to 40 frames per second. Reduced motion presents a static opening with direct access to the studio and plant-selection journey. A photographic HTML fallback remains visible if imagery or WebGL fails. Hidden tabs pause rendering, and leaving the landing disposes its GPU resources. The studio uses its original interactive 3D model, illustrated fallback and keyboard controls.

## Checkout

The studio offers three editable landscapes and an optional footbridge or stone lantern. By default all 54 kits use sample SGD prices and an explicitly labelled demo checkout. Completing it collects no information and creates no order. For live sales, add the merchant's approved Stripe Payment Link and matching SGD price for each offered kit to src/domain/listings.json, then rebuild. For example the key for the default kit is bowl-fern-slate and its value has url and sgd fields. Add -bridge or -lantern to the key for a kit with a miniature. Each link must sell that exact configuration. Set delivery options and handle fulfilment in the merchant account. Only hosted checkout links belong in this public bundle.

## Browser checks

Open the studio, apply “a moss dome with sand”, then change planting manually. Rotate by dragging or focus the model and use the left/right arrow keys. Review the selections and total, complete the demo or dismiss it with Escape. Check narrow screens and the illustrated fallback when WebGL is unavailable.
