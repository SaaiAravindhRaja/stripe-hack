import { useEffect, useRef, useState } from "react";
import bowl from "../assets/fern-bowl-cutout.webp";
import forest from "../assets/forest-clearing.webp";
import "./landing-experience.css";

const moments = [
  { label: "A little closer to nature", title: <>A forest.<br /><i>Within reach.</i></>, text: "A living world of fern, moss and stone. Shaped by you." },
  { label: "Beneath the glass", title: <>An entire world.<br /><i>In the smallest details.</i></>, text: "Soft cushions of moss. A winding slate path. Take a moment to look closer." },
  { label: "Under the canopy", title: <>Room to grow.<br /><i>Space to breathe.</i></>, text: "Light filters through the ferns. The forest finds its own quiet rhythm." },
  { label: "A world in a drop", title: <>Nature, held<br /><i>in a moment.</i></>, text: "A little water. A little light. A daily invitation to slow down." },
  { label: "Your own small world", title: <>Bring the<br /><i>outside in.</i></>, text: "Choose your vessel. Find your planting. Make room for a little wilderness." },
];

export default function LandingExperience({ dusk }) {
  const root = useRef(null), host = useRef(null), runtime = useRef(null);
  const [status, setStatus] = useState("loading");
  const [moment, setMoment] = useState(0);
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
  const copy = moments[moment];
  return <main className={"terrarium-journey " + status} data-moment={moment} data-light={dusk ? "dusk" : "day"} ref={root}>
    <div className="terrarium-screen">
      <div className="terrarium-fallback" aria-hidden="true" style={{ backgroundImage: `url(${forest})` }}><img src={bowl} alt="" /></div>
      <div className="terrarium-canvas" ref={host} role="img" aria-label="A sunlit glass terrarium in a lush forest. Scroll through detailed views of moss, ferns and a dewdrop." />
      <div className="terrarium-shade" />
      <section className="terrarium-copy">
        <div className="terrarium-words" key={moment}>
          <p className="terrarium-eyebrow">{copy.label}</p>
          <h1>{copy.title}</h1>
          <p className="terrarium-description">{copy.text}</p>
        </div>
      </section>
      <div className="terrarium-footer">
        <button className={moment === 4 ? "terrarium-return" : "terrarium-scroll"} onClick={() => {
          if (moment === 4) {
            window.scrollTo({ top: 0, behavior: "instant" });
            document.querySelector(".brand")?.focus({ preventScroll: true });
            return;
          }
          const start = window.scrollY + root.current.getBoundingClientRect().top;
          const distance = root.current.offsetHeight - host.current.clientHeight;
          window.scrollTo({ top: start + distance * [.31, .61, .83, 1][moment], behavior: "smooth" });
        }}>
          {moment < 4 && <span className="scroll-line" aria-hidden="true" />}
          {moment === 0 ? "Step inside" : moment === 4 ? "Back to the clearing" : "Keep exploring"}
        </button>
        <div className="terrarium-actions">
          <a className="terrarium-help" href="#quiz">Find my terrarium</a>
          <a href="#studio" className="terrarium-build">Create your world <span aria-hidden="true">↗</span></a>
        </div>
      </div>
      <div className="terrarium-progress" aria-hidden="true" />
    </div>
  </main>;
}
