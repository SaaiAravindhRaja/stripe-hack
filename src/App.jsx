import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { configure, initialKit, landscapes, offer, options } from "./domain/kit.js";
import { plants } from "./domain/model.js";
import fernCrossing from "./assets/landscapes/fern-crossing.webp";
import lanternGarden from "./assets/landscapes/lantern-garden.webp";
import veinedGrove from "./assets/landscapes/veined-grove.webp";
import ForestMusic from "./components/ForestMusic.jsx";
import TerrariumQuiz from "./components/TerrariumQuiz.jsx";
import glasshouse from "./assets/astranium-glasshouse.svg";
import forestClearing from "./assets/forest-clearing.webp";
import blueHour from "./assets/blue-hour.webp";
import blueHourMobile from "./assets/blue-hour-mobile.webp";
import ladybird from "./assets/ladybird.webp";
import fernBowl from "./assets/fern-bowl-cutout.webp";
import forestClearingMobile from "./assets/forest-clearing-mobile.webp";
import LandingJourney from "./components/LandingJourney.jsx";
import { CameraViews } from "./components/LandingJourney.jsx";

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

function Studio({ kit, setKit }) {
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState("");
  const [checkout, setCheckout] = useState(false);
  const [method, setMethod] = useState("landscape");
  const listing = offer(kit);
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
      </div>
      <div className="workspace">
        <Suspense
          fallback={<div className="stage loading">Loading preview…</div>}
        >
          <Preview kit={kit} />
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
              <small role="status">{feedback}</small>
            </form>}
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
  const [route, setRoute] = useState(location.hash);
  const studio = route === "#studio";
  const quiz = route === "#quiz";
  const [kit, setKit] = useState({ ...initialKit, miniature: "none" });
  useEffect(() => {
    function navigate() {
      setRoute(location.hash);
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  useEffect(() => {
    document.title = studio
      ? "Terrarium studio · Astranium"
      : quiz ? "Find your terrarium · Astranium" : "Astranium · Terrarium atelier";
  }, [studio, quiz]);
  return (
    <>
      <header className={!studio && !quiz ? "forest-header" : undefined}>
        <a className="brand" href="#home" aria-label="Astranium home">
          <img className="mark" src={glasshouse} width="40" height="40" alt="" />
          Astranium
        </a>
        {!studio && !quiz && (
          <div className="forest-controls">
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
        {(studio || quiz) && (
          <a className="nav" href="#home">
            Back to home <span aria-hidden="true">↗</span>
          </a>
        )}
      </header>
      {studio ? (
        <Studio kit={kit} setKit={setKit} />
      ) : quiz ? (
        <TerrariumQuiz onChoose={(recommendedKit) => {
          setKit({ ...recommendedKit, miniature: "none" });
          location.hash = "#studio";
        }} />
      ) : (
        <LandingJourney>
        <main className="landing" data-light={dusk ? "dusk" : "daylight"}>
          <div className="forest-scene">
            <picture>
              <source media="(max-width: 760px), (max-width: 1024px) and (orientation: portrait)" srcSet={forestClearingMobile} />
              <img className="forest-backdrop" src={forestClearing} width="1672" height="941" fetchPriority="high"
                alt="" />
            </picture>
            <picture>
              <source media="(max-width: 760px), (max-width: 1024px) and (orientation: portrait)" srcSet={blueHourMobile} />
              <img className="forest-backdrop evening-clearing" src={blueHour} width="1672" height="941"
                fetchPriority="low" alt="" />
            </picture>
            <div className="canopy-light" aria-hidden="true" />
            <div className="canopy-rain" aria-hidden="true" />
            <div className="forest-mist" aria-hidden="true" />
            <div className="forest-stage">
              <div className="forest-vessel">
                <img className="vessel-cutout" width="940" height="845" src={fernBowl} fetchPriority="high"
                  alt="A ladybird explores the moss and stone beneath the ferns in a glass terrarium." />
                <svg className="vessel-wildlife" viewBox="0 0 400 360" preserveAspectRatio="none" aria-hidden="true">
                  <g className="moss-walker">
                    <g stroke="#34271b" strokeWidth=".7" strokeLinecap="round" fill="none">
                      <path className="walking-legs" d="M3 -2.5l2 -1.6 1.6 -.2 M-1 2.5l-.4 1.8 -1.4 1 M-4 -2l-2 -1.2 -1.2 .2" />
                      <path className="walking-legs stride-back" d="M3 2.5l2 1.6 1.6 .2 M-1 -2.5l-.4 -1.8 -1.4 -1 M-4 2l-2 1.2 -1.2 -.2" />
                    </g>
                    <image href={ladybird} x="-7.5" y="-5" width="15" height="10" />
                  </g>
                </svg>
                <div className="bowl-dew" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
              </div>
            </div>

          </div>
          <CameraViews />
          <section className="intro">
            <h1>A forest<br /><i>in miniature.</i></h1>
            <p>Shape a little world of fern, moss and stone. Choose your glass and plant it in the 3D studio.</p>
            <div className="landing-actions">
              <a className="primary" href="#studio">
                Build your terrarium <span>→</span>
              </a>
              <a className="text-link" href="#quiz">Help me choose</a>
            </div>
          </section>
          <span className="journey-cue" aria-hidden="true">Scroll both ways to explore<span /></span>
          <button className="journey-exit" hidden onClick={() => {
            window.scrollTo({ top: 0, behavior: "instant" });
            document.querySelector(".forest-header .brand")?.focus({ preventScroll: true });
          }}>Back to landing ↑</button>
          <div className="journey-progress" aria-hidden="true" />
        </main>
        </LandingJourney>
      )}
    </>
  );
}
