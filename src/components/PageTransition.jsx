import { useState } from "react";
import terrarium from "../assets/fern-bowl-cutout.webp";
import mark from "../assets/astranium-glasshouse.svg";
import "./page-transition.css";

const destinations = { "#studio": "Entering the studio", "#quiz": "Finding your little world", "#home": "Returning to the forest" };
const motes = [[12, 60], [21, 30], [33, 10], [76, 21], [89, 46], [81, 73], [16, 82], [64, 6]];

export default function PageTransition({ destination = "#studio", phase = "loading", compact = false }) {
  const [assembled, setAssembled] = useState(false);
  return <div className={compact ? "botanical-loader botanical-loader-inline" : "botanical-loader page-transition"} data-phase={phase} data-assembled={assembled} role="status" aria-live="polite">
    <div className="loader-atmosphere" aria-hidden="true" />
    <div className="loader-brand" aria-hidden="true"><img src={mark} alt="" />Astranium</div>
    <div className="loader-composition">
      <div className="loader-world" aria-hidden="true">
        <div className="loader-aura" /><div className="loader-ground" />
        <div className="loader-terrarium">
          <svg className="loader-glass" viewBox="0 0 940 840" fill="none">
            <ellipse className="loader-rim" cx="470" cy="49" rx="263" ry="37" />
            <path className="loader-contour" pathLength="1" d="M211 52C215 113 72 137 27 324C-21 522 71 724 197 788C298 837 642 837 743 788C869 724 961 522 913 324C868 137 725 113 729 52" />
          </svg>
          <div className="loader-soil"><img src={terrarium} alt="" decoding="async" /></div>
          <div className="loader-canopy" onAnimationEnd={event => {
            if (event.animationName === "world-grow") setAssembled(true);
          }}><img src={terrarium} alt="" decoding="async" /></div>
          <div className="loader-glint"><span /><span /></div>
        </div>
        {motes.map(([x, y], index) => <span key={index} className="loader-mote" style={{ "--x": `${x}%`, "--y": `${y}%`, "--delay": `${index * .13}s`, "--drift": `${index % 2 ? 12 : -12}px` }} />)}
      </div>
      <div className="loader-copy">
        <p className="loader-destination">{destinations[destination] || destinations["#home"]}</p>
        <p className="loader-title">A little world,<br /><i>taking shape.</i></p>
        <div className="loader-breath" aria-hidden="true"><span /><span /><span /></div>
      </div>
    </div>
    <span className="loader-footnote" aria-hidden="true">A LITTLE CLOSER TO NATURE</span>
  </div>;
}
