import { useEffect, useRef, useState } from "react";
import bowl from "../assets/fern-bowl-cutout.webp";
import forest from "../assets/forest-clearing.webp";
import "./landing-experience.css";

const moments = [
  { title: <>A world.<br /><i>Within yours.</i></>, text: "A living landscape of fern, moss and stone. Small enough to hold. Rich enough to get lost in." },
  { title: <>Life in<br /><i>every layer.</i></>, text: "Glass catches the light. Moss softens the ground. A little forest finds its balance." },
  { title: <>Come a<br /><i>little closer.</i></>, text: "Follow the slate path beneath the ferns. Discover the quiet details of a miniature world." },
  { title: <>Make room<br /><i>for nature.</i></>, text: "Choose your glass, plant your landscape and make this little world your own." },
];

export default function LandingExperience({ dusk }) {
  const root = useRef(null);
  const host = useRef(null);
  const runtime = useRef(null);
  const [status, setStatus] = useState("loading");
  const [moment, setMoment] = useState(0);
  useEffect(() => {
    let active = true;
    import("./landingScene.js").then(({ createLandingScene }) => {
      if (!active) return;
      runtime.current = createLandingScene(host.current, root.current, setMoment, () => { setMoment(0); setStatus("fallback"); });
      setStatus("ready");
    }).catch(() => { if (active) setStatus("fallback"); });
    return () => { active = false; runtime.current?.dispose(); runtime.current = null; };
  }, []);
  useEffect(() => { runtime.current?.setDusk(dusk); }, [dusk, status]);
  const copy = moments[moment];
  return <main className={"terrarium-journey " + status} ref={root}>
    <div className="terrarium-screen">
      <div className="terrarium-fallback" aria-hidden="true" style={{ backgroundImage: `url(${forest})` }}>
        <img src={bowl} alt="" />
      </div>
      <div className="terrarium-canvas" ref={host} role="img" aria-label="A glass terrarium with fern, moss and slate, set in a misty woodland. Scroll to move around it." />
      <div className="terrarium-shade" />
      <section className="terrarium-copy">
        <p className="terrarium-eyebrow">Living worlds, thoughtfully made</p>
        <h1>{copy.title}</h1>
        <p className="terrarium-description">{copy.text}</p>
        <div className="terrarium-actions">
          <a href="#studio" className="terrarium-build">Build your terrarium</a>
          <a href="#quiz">Help me choose</a>
        </div>
      </section>
      <div className="terrarium-footer">
        <span className="terrarium-scroll">Scroll to explore <span aria-hidden="true">↓</span></span>
        <span className="terrarium-caption">Fern, moss & slate</span>
        <button hidden={moment === 0} onClick={() => {
          window.scrollTo({ top: 0, behavior: "instant" });
          document.querySelector(".brand")?.focus({ preventScroll: true });
        }}>Back to the clearing</button>
      </div>
    </div>
  </main>;
}
