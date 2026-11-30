import { useId } from 'react';
import { themes, growthAt, previewDescription } from '../domain/model.js';

function Foliage({ kind }) {
  if (kind === 'moss') return null;
  return [[215, 267, .85, -22], [300, 275, 1.15, 8], [350, 280, .7, 28]].map(([x, y, scale, angle]) => (
    <g key={x} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <g className="diagram-frond">
      <path d="M0 6Q-4 -55 0 -110" stroke="#426d3b" strokeWidth="3" fill="none" />
      {Array.from({ length: 5 }, (_, i) => {
        const leafY = -22 - i * 16;
        if (kind === 'fern') return <path key={i} d={`M0 ${leafY} Q-40 ${leafY - 28} -44 ${leafY - 8} Q-22 ${leafY + 8} 0 ${leafY} M0 ${leafY} Q40 ${leafY - 28} 44 ${leafY - 8} Q22 ${leafY + 8} 0 ${leafY}`} fill={i % 2 ? '#648447' : '#3c714a'} />;
        return [-1, 1].map(side => (
          <g key={`${i}-${side}`} transform={`translate(${side * 17} ${leafY}) rotate(${side * 40})`}>
            <ellipse rx={kind === 'round' ? 18 : 13} ry={kind === 'round' ? 18 : 24} fill={i % 2 ? '#62874c' : '#355f40'} />
            {kind === 'veins' && <path d="M0 -20V20M0 -9L-8 -15M0 0L9 -8M0 9L-8 1" fill="none" stroke="#c4d49b" strokeWidth="1.2" />}
          </g>
        ));
      })}
      </g>
    </g>
  ));
}

export default function TerrariumPreview({ scene, exploded = false, wildlife = false }) {
  const id = useId().replaceAll(':', '');
  const theme = themes[scene.theme];
  const growth = growthAt(scene.week);
  const description = previewDescription(scene);
  const outline = scene.vessel === 'dome'
    ? 'M156 292V174 A124 124 0 0 1 404 174V292 Q280 326 156 292Z'
    : 'M195 98 Q280 78 365 98 L365 127 C465 225 409 314 280 314 C151 314 95 225 195 127Z';
  const accent = { stone: '#9caaa0', sand: '#d6c69d', bark: '#76513b' }[scene.accent];

  return <svg className={exploded ? "diagram exploded" : "diagram"} viewBox="0 0 560 370" role="img" aria-labelledby={`${id}-title`}>
    <title id={`${id}-title`}>{description}</title>
    <defs>
      <clipPath id={`${id}-clip`}><path d={outline} /></clipPath>
      <clipPath id={`${id}-left`}><rect width="280" height="370" /></clipPath>
      <clipPath id={`${id}-right`}><rect x="280" width="280" height="370" /></clipPath>
      <g id={`${id}-shell`}>
        <path d={outline} fill={`url(#${id}-glass)`} />
    <path d={outline} fill="none" stroke="#ecf7e6" strokeWidth="2" />
    <path d="M177 240V173Q177 120 205 104" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="8" strokeLinecap="round" />
    {scene.vessel === 'dome' ? <g><ellipse cx="280" cy="50" rx="18" ry="6" fill="#c2ab83" /><path d="M264 49V42Q280 34 296 42V49" fill="#b69c75" /></g> : <ellipse cx="280" cy="98" rx="85" ry="13" fill="none" stroke="#f1faeb" strokeWidth="4" />}
      </g>
      <linearGradient id={`${id}-glass`} x1="0" x2="1">
        <stop stopColor="#d7f0e7" stopOpacity=".42" />
        <stop offset=".5" stopColor="#d0ede2" stopOpacity=".07" />
        <stop offset="1" stopColor="#9dcabc" stopOpacity=".34" />
      </linearGradient>
      <radialGradient id={`${id}-contact`}>
        <stop stopColor="#172016" stopOpacity=".64" />
        <stop offset=".57" stopColor="#172016" stopOpacity=".40" />
        <stop offset="1" stopColor="#172016" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="560" height="370" fill={theme.wall} />
    <circle cx="425" cy="85" r="105" fill={theme.glow} opacity=".35" />
    <path d="M45 0V300M0 130H140M140 0V300" stroke={theme.shelf} opacity=".2" strokeWidth="3" />
    <rect y="303" width="560" height="67" fill={theme.shelf} />
    <path d="M0 322H560M60 350H420" stroke="#fff" strokeOpacity=".15" />
    <ellipse cx="299" cy="320" rx="166" ry="21" fill={`url(#${id}-contact)`} />
    <g className="diagram-model">
    {["left", "right"].map(side => <g key={side} className={`diagram-glass-${side}`}>
      <g clipPath={`url(#${id}-${side})`}>
        <use href={`#${id}-shell`} />
        <g clipPath={`url(#${id}-clip)`}>
          {Array.from({ length: 32 }, (_, i) => {
            const x = 159 + (i * 79) % 242, y = 123 + (i * 43) % 127;
            return <ellipse key={i} className="diagram-dew" cx={x} cy={y} rx={1 + i % 3 * .4} ry={2 + i % 3 * .6} fill="#ebfff5" opacity=".6" />;
          })}
        </g>
        <path className="diagram-cut" d={scene.vessel === "dome" ? "M280 49V309" : "M280 86V314"} stroke="#e0f2e7" strokeWidth="3" />
      </g>
    </g>)}
    <g className="diagram-soil"><g clipPath={`url(#${id}-clip)`}>
      <path d="M120 279 Q280 245 440 279V340H120Z" fill="#644c34" />
      <path d="M120 294Q280 277 440 294V325H120Z" fill={accent} />
      <path d="M130 307H430" stroke="#493e30" strokeWidth="7" strokeDasharray="7 5" />
    </g></g>
    <g className="diagram-plants"><g clipPath={`url(#${id}-clip)`}>
      <ellipse cx="283" cy="281" rx="117" ry="23" fill="#385b36" />
      {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`translate(${175 + i * 19} ${273 + (i % 3) * 6}) scale(${growth.scale})`}>
        <ellipse rx={18 + (i % 3) * 5} ry={13 + (i % 2) * 7} fill={i % 2 ? '#719444' : '#527c3b'} />
        <path d="M-7 -5l2 -4M0 -4l2 -5M8 -3l2 -4" stroke="#a3b96c" strokeWidth="2" />
      </g>)}
      <Foliage kind={scene.planting} />
    </g></g>
    <g className="diagram-decor">
      <g fill={accent} stroke="#fff" strokeOpacity=".2">
        <ellipse cx="330" cy="284" rx="26" ry="10" />
        <ellipse cx="347" cy="275" rx="16" ry="9" />
        <ellipse cx="240" cy="293" rx="18" ry="7" />
      </g>
      {scene.miniature === "lantern" && <g transform="translate(295 278)">
        <path d="M-12 0h24l-6-6h-3v-11h-6v11h-3z" fill="#858678"/>
        <rect x="-7" y="-29" width="14" height="14" fill="#ddbd80" stroke="#626758" strokeWidth="3"/>
        <path d="m-13-29 11-10h4l11 10z" fill="#626758"/>
      </g>}
      {scene.miniature === "bridge" && <g fill="none" stroke="#956a45" strokeLinejoin="round">
        <path d="M245 281q28-22 62-5" strokeWidth="8"/>
        <path d="M245 281v-12q28-22 62-5v12m-32-11v-10" strokeWidth="3"/>
      </g>}
    </g>

    {wildlife && <g className="diagram-wildlife">
      <g transform="translate(195 278)"><g className="diagram-snail"><ellipse rx="13" ry="4" fill="#c0aa78"/><circle cy="-6" r="8" fill="#9f693e"/><path d="M-4 -5q2 -8 6 -3t-4 4M9 -1l3 -6" stroke="#543921" fill="none"/></g></g>
      <g transform="translate(363 268)"><g className="diagram-ladybird"><circle cx="6" r="3" fill="#231e1a"/><ellipse rx="6" ry="4" fill="#c34932"/><path d="M-5 0h10m-7 -2h1m2 4h1" stroke="#38211a"/></g></g>
    </g>}
    <ellipse cx="280" cy="310" rx="128" ry="10" fill="#73563d" />
    </g>
  </svg>;
}
