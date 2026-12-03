import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { configure, initialKit, landscapes, offer, options, surpriseKit } from "./domain/kit.js";
import { plants } from "./domain/model.js";
import fernCrossing from "./assets/landscapes/fern-crossing.webp";
import lanternGarden from "./assets/landscapes/lantern-garden.webp";
import veinedGrove from "./assets/landscapes/veined-grove.webp";
import ForestMusic from "./components/ForestMusic.jsx";
import TerrariumQuiz from "./components/TerrariumQuiz.jsx";
import glasshouse from "./assets/astranium-glasshouse.svg";
import LandingExperience from "./components/LandingExperience.jsx";
import PageTransition from "./components/PageTransition.jsx";
import Marketplace from "./components/Marketplace.jsx";
import usePageTransition from "./components/usePageTransition.js";

const Preview = lazy(() => import("./components/KitPreview.jsx"));
const landscapeImages = { "Fern crossing": fernCrossing, "Lantern garden": lanternGarden, "Veined grove": veinedGrove };
const labels = { vessel: "Vessel", plant: "Planting", ground: "Ground cover", miniature: "Miniature" };
const formatPrice = (price) =>
  "S$" + price.toLocaleString("en-SG", { maximumFractionDigits: 2 });

function Checkout({ kit, close }) {
  const dialog = useRef(null);
  const [complete, setComplete] = useState(false);
  const { price, url } = offer(kit);
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  return (
    <dialog ref={dialog} aria-labelledby="summary-title" onClose={close}>
      <button
        className="close"
        aria-label="Close order review"
        onClick={() => dialog.current.close()}
      >
        ×
      </button>
      <h2 id="summary-title">
        {complete ? "Demo complete." : "Your terrarium"}
      </h2>
      {complete ? (
        <>
          <p>
            You’ve tried the full checkout. No payment was taken or order
            placed.
          </p>
          <button className="primary" onClick={() => dialog.current.close()}>
            Back to studio
          </button>
        </>
      ) : (
        <>
          <dl>
            {Object.keys(labels).map((key) => (
              <div key={key}>
                <dt>{labels[key]}</dt>
                <dd>{options[key][kit[key]][0]}</dd>
              </div>
            ))}
            <div>
              <dt>{url ? "Kit price" : "Example kit price"}</dt>
              <dd>{formatPrice(price)}</dd>
            </div>
          </dl>
          {url ? (
            <a className="primary" href={url}>
              Continue to Stripe <span>↗</span>
            </a>
          ) : (
            <>
              <p>
                This is a demo checkout. No payment or delivery details are
                needed.
              </p>
              <button className="primary" onClick={() => setComplete(true)}>
                Complete demo checkout <span>→</span>
              </button>
            </>
          )}
        </>
      )}
    </dialog>
  );
}

function Studio({ kit, setKit, onReady }) {
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState("");
  const [checkout, setCheckout] = useState(false);
  const [method, setMethod] = useState("landscape");
  const listing = offer(kit);
  function surprise() {
    const next = surpriseKit(kit);
    setKit(next);
    setText("");
    setFeedback("Ready to explore: " + Object.entries(next).map(([field, value]) =>
      field === "miniature" && value === "none" ? "No miniature" : options[field][value][0]).join(" · ") + ".");
  }
  function apply(event) {
    event.preventDefault();
    const { kit: next, applied } = configure(text, kit);
    if (applied.length) {
      setKit(next);
    }
    setFeedback(
      applied.length
        ? "Applied " + applied.join(", ").toLowerCase() + "."
        : "Try a style like “calm” or “woodland”, or name a part like “glass dome”.",
    );
  }
  return (
    <main className="studio">
      <div className="studio-title">
        <h1>Terrarium <i>studio.</i></h1>
        <button type="button" className="studio-surprise" onClick={surprise} title="Create a complete terrarium configuration">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="4" />
            <path strokeLinecap="round" strokeWidth="3" d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" />
          </svg>
          Surprise me
        </button>
      </div>
      <div className="workspace">
        <Suspense
          fallback={<PageTransition compact destination="#studio" />}
        >
          <Preview kit={kit} onReady={onReady} />
        </Suspense>
        <div className="settings">
          <div className="kit-options">
            <div className="design-method" role="group" aria-label="Design method">
              <button type="button" aria-pressed={method === "landscape"} onClick={() => setMethod("landscape")}>Landscapes</button>
              <button type="button" aria-pressed={method === "prompt"} onClick={() => setMethod("prompt")}>Write a prompt</button>
            </div>
            {method === "landscape" ? <fieldset className="landscapes">
              <legend>Start with a landscape</legend>
              <div className="landscape-list">
                {landscapes.map(({ name, kit: design }) => (
                  <button type="button" key={name}
                    aria-pressed={Object.entries(design).every(([part, value]) => kit[part] === value)}
                    onClick={() => { setKit({ ...design }); setText(""); setFeedback(""); }}>
                    <img src={landscapeImages[name]} alt="" />
                    <strong>{name}</strong>
                    <small>{options.plant[design.plant][0]} · {options.ground[design.ground][0]}</small>
                  </button>
                ))}
              </div>
            </fieldset> :
            <form className="design-composer" onSubmit={apply}>
              <label htmlFor="design">Describe your terrarium</label>
              <div className="prompt">
                <textarea
                  id="design"
                  value={text}
                  onChange={(e) => { setText(e.target.value); setFeedback(""); }}
                  enterKeyHint="go"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      if (text.trim()) e.currentTarget.form.requestSubmit();
                    }
                  }}
                  placeholder="A moss dome with pale sand and a stone lantern…"
                  rows="2"
                />
                <button
                  aria-label="Apply description"
                  title="Apply description"
                  disabled={!text.trim()}
                >
                  Apply
                </button>
              </div>
            </form>}
            <small className="design-feedback" role="status">{feedback}</small>
            <h2 className="materials-title">Customise your kit</h2>
            {Object.entries(options).map(([field, values]) => (
              <details className="material-row" name="kit-materials" key={field}>
                <summary>
                  <span className={"swatch " + kit[field]} aria-hidden="true" />
                  <strong>{labels[field]}</strong>
                  <span className="current-material">{options[field][kit[field]][0]}</span>
                  <span className="disclosure-arrow" aria-hidden="true" />
                </summary>
                <div className="choices" role="group" aria-label={labels[field]}>
                  {Object.entries(values).map(([id, [name]]) => (
                    <button
                      key={id}
                      aria-pressed={kit[field] === id}
                      onClick={() => {
                        setKit({ ...kit, [field]: id });
                        setFeedback("");
                      }}
                    >
                      {field !== "miniature" && <span aria-hidden="true" className={"swatch " + id} />}{name}
                    </button>
                  ))}
                </div>
                {field === "plant" && <small className="plant-care">{plants.find(plant => plant.id === kit.plant)?.note}</small>}
              </details>
            ))}
          </div>
          <div className="purchase">
            <div>
              <small>{listing.url ? "Kit price" : "Demo kit price"}</small>
              <strong>{formatPrice(listing.price)}</strong>
            </div>
            <button className="primary" onClick={() => setCheckout(true)}>
              Buy this kit <span>→</span>
            </button>
          </div>
        </div>
      </div>
      {checkout && <Checkout kit={kit} close={() => setCheckout(false)} />}
    </main>
  );
}

export default function App() {
  const [dusk, setDusk] = useState(false);
  const [autoplay, setAutoplay] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const { route, transition, onReady } = usePageTransition();
  const studio = route === "#studio";
  const quiz = route === "#quiz";
  const market = route === "#marketplace";
  const [kit, setKit] = useState({ ...initialKit, miniature: "none" });
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    document.title = studio
      ? "Terrarium studio · Astranium"
      : quiz ? "Find your terrarium · Astranium" : market ? "Marketplace · Astranium" : "Astranium · Terrarium atelier";
  }, [studio, quiz, market]);
  return (
    <>
      <div className="page-content" inert={Boolean(transition)} aria-busy={Boolean(transition)}>
      <header className={!studio && !quiz && !market ? "forest-header cinematic-header" : undefined}>
        <a className="brand" href="#home" aria-label="Astranium home">
          <img className="mark" src={glasshouse} width="40" height="40" alt="" />
          Astranium
        </a>
        {!studio && !quiz && !market && <a className="home-market-link" href="#marketplace">Marketplace</a>}
        {!studio && !quiz && !market && (
          <div className="forest-controls">
            <button type="button" className="forest-autoplay" aria-label="Autoplay"
              aria-pressed={autoplay && !reducedMotion} disabled={reducedMotion}
              title={reducedMotion ? "Autoplay is off while reduced motion is enabled" : undefined}
              onClick={() => setAutoplay(active => !active)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.6" aria-hidden="true">
                {autoplay && !reducedMotion
                  ? <path d="M8 5v14M16 5v14" />
                  : <path d="m8 5 11 7-11 7Z" />}
              </svg>
              Autoplay {autoplay && !reducedMotion ? "on" : "off"}
            </button>
            <button type="button" className="forest-light-switch" aria-pressed={dusk}
              onClick={() => setDusk(active => !active)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.6" aria-hidden="true">
                <path d="M20.4 14.2A8.8 8.8 0 0 1 9.8 3.6a8.8 8.8 0 1 0 10.6 10.6Z" />
              </svg>
              Dusk
            </button>
            <ForestMusic />
          </div>
        )}
        {(studio || quiz || market) && <nav className="app-page-nav" aria-label="Pages"><a href="#marketplace" aria-current={market ? "page" : undefined}>Marketplace</a><a href="#studio" aria-current={studio ? "page" : undefined}>Studio</a><a href="#home">Home</a></nav>}
      </header>
      {market ? <Marketplace onReady={onReady} onStudio={next => { setKit({ ...next }); location.hash = "#studio"; }} /> : studio ? (
        <Studio kit={kit} setKit={setKit} onReady={onReady} />
      ) : quiz ? (
        <TerrariumQuiz onReady={onReady} onChoose={(recommendedKit) => {
          setKit({ ...recommendedKit, miniature: "none" });
          location.hash = "#studio";
        }} />
      ) : (
        <LandingExperience dusk={dusk} autoplay={autoplay} onReady={onReady} />
      )}
      </div>
      {transition && <PageTransition {...transition} />}
    </>
  );
}
