import "./page-transition.css";

const destinations = { "#studio": "Entering the studio", "#quiz": "Finding your little world", "#home": "Returning to the forest" };

export default function PageTransition({ destination = "#studio", phase = "loading", compact = false }) {
  return <div className={compact ? "botanical-loader botanical-loader-inline" : "botanical-loader page-transition"} data-phase={phase} role="status" aria-live="polite">
    <div className="loader-brand" aria-hidden="true">Astranium</div>
    <div className="loader-composition">
      <div className="loader-garden" aria-hidden="true">
        <div className="loader-orbit" /><div className="loader-halo" />
        <svg viewBox="0 0 160 180" fill="none">
          <path className="loader-vessel" pathLength="1" d="M36 116C30 140 44 160 80 160s50-20 44-44M36 116c18 7 70 7 88 0" />
          <path className="loader-stem" pathLength="1" d="M80 144V83c0-20 6-36 16-50" />
          <path className="loader-leaf leaf-one" d="M80 116C53 115 43 99 43 82c24 0 39 13 37 34Z" />
          <path className="loader-leaf leaf-two" d="M80 98c27-1 40-17 40-35-25 0-41 15-40 35Z" />
          <path className="loader-leaf leaf-three" d="M84 73c-22-2-31-17-29-33 22 3 33 15 29 33Z" />
          <path className="loader-leaf leaf-four" d="M90 51c-1-19 10-32 27-36 3 20-8 33-27 36Z" />
          <path className="loader-earth" d="M51 144c15 6 43 6 58 0" />
        </svg>
      </div>
      <p className="loader-destination">{destinations[destination] || destinations["#home"]}</p>
      <p className="loader-title">A little world,<br /><i>taking shape.</i></p>
      <div className="loader-track" aria-hidden="true"><span /></div>
    </div>
    <span className="loader-footnote" aria-hidden="true">A LITTLE CLOSER TO NATURE</span>
  </div>;
}
