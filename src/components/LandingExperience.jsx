import { useEffect, useRef, useState } from "react";
import bowl from "../assets/fern-bowl-cutout.webp";
import forest from "../assets/forest-clearing.webp";
import "./landing-experience.css";
import { tourStops } from "./journeyTour.js";

export default function LandingExperience({ dusk, autoplay, onReady }) {
  const root = useRef(null), host = useRef(null), runtime = useRef(null);
  const [status, setStatus] = useState("loading");
  const [moment, setMoment] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  useEffect(() => {
    setDetailsOpen(false);
    runtime.current?.refresh();
  }, [moment]);
  useEffect(() => {
    let active = true;
    import("./landingScene.js").then(async ({ createLandingScene }) => {
      if (!active) return;
      const view = await createLandingScene(host.current, root.current, setMoment, () => {
        if (active) { setMoment(0); setStatus("fallback"); }
      });
      if (!active) { view.dispose(); return; }
      runtime.current = view;
      setStatus("ready");
    }).catch(() => { if (active) setStatus("fallback"); });
    return () => { active = false; runtime.current?.dispose(); runtime.current = null; };
  }, []);
  useEffect(() => { runtime.current?.setDusk(dusk); }, [dusk, status]);
  useEffect(() => { runtime.current?.setAutoplay(autoplay); }, [autoplay, status]);
  useEffect(() => { runtime.current?.setReading(detailsOpen); }, [detailsOpen, status]);
  useEffect(() => { if (status !== "loading") onReady?.(); }, [status, onReady]);
  const copy = tourStops[moment];
  return <main className={"terrarium-journey " + status} data-moment={moment} data-interior={Boolean(copy.image)} data-light={dusk ? "dusk" : "day"} ref={root}>
    <div className="terrarium-screen">
      <div className="terrarium-fallback" aria-hidden="true" style={{ backgroundImage: `url(${forest})` }}><img src={bowl} alt="" /></div>
      <div className="terrarium-canvas" ref={host} role="img" aria-label="A sunlit glass terrarium in a lush forest. An automatic camera journey moves through moss, ferns and a dewdrop. Scroll forward or backward to explore at your own pace." />
      <div className="terrarium-shade" />
      <section className="terrarium-copy">
        <div className="terrarium-words" key={moment}>
          <p className="terrarium-eyebrow">{copy.label}</p>
          <h1>{copy.title[0]}<br /><i>{copy.title[1]}</i></h1>
          <p className="terrarium-description">{copy.text}</p>
        </div>
        {copy.detail && <div className="tour-reading">
          <button className="tour-read" aria-expanded={detailsOpen} aria-controls="tour-field-note" onClick={() => setDetailsOpen(open => !open)}>
            {detailsOpen ? "Close field note" : "Read the field note"}<span aria-hidden="true">{detailsOpen ? "−" : "+"}</span>
          </button>
          <div id="tour-field-note" className="tour-field-note" hidden={!detailsOpen}>
            <p>{copy.detail}</p><p className="tour-observation">{copy.observation}</p>
          </div>
        </div>}
        <nav className="terrarium-actions" aria-label="Start your terrarium">
          <a href="#studio" className="terrarium-build">Create your world <span aria-hidden="true">↗</span></a>
          <a className="terrarium-help" href="#quiz">Find my terrarium</a>
        </nav>
      </section>
      {copy.pin && <button className="tour-pin" data-tour-anchor aria-label={"Inspect " + copy.pin.toLowerCase()} aria-expanded={detailsOpen} aria-controls="tour-field-note" onClick={() => setDetailsOpen(open => !open)}>
        <span className="tour-pin-ring" aria-hidden="true" /><span className="tour-pin-label">{copy.pin}</span>
      </button>}
    </div>
  </main>;
}
