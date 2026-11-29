export const plants = [
  { id: 'fittonia', name: 'Nerve plant', latin: 'Fittonia albivenis', light: ['medium'], temperature: ['warm'], care: ['weekly'], shape: 'veins', note: 'Bright indirect light; keep lightly moist. Check weekly and vent if condensation persists.' },
  { id: 'fern', name: 'Lemon button fern', latin: 'Nephrolepis cordifolia', light: ['low', 'medium'], temperature: ['cool', 'warm'], care: ['weekly'], shape: 'fern', note: 'Indirect light and steady humidity. Check moisture weekly; trim tired fronds and avoid waterlogging.' },
  { id: 'pilea', name: 'Artillery plant', latin: 'Pilea microphylla', light: ['medium'], temperature: ['warm'], care: ['weekly', 'fortnightly'], shape: 'round', note: 'Filtered light and a humid enclosure. Inspect every 1–2 weeks; trim growth and avoid standing water.' },
  { id: 'moss', name: 'Cushion moss', latin: 'Leucobryum sp.', light: ['low', 'medium'], temperature: ['cool', 'warm'], care: ['weekly', 'fortnightly'], shape: 'moss', note: 'Gentle indirect light in a humid enclosure. Inspect every 1–2 weeks; mist only when drying, using low-mineral water.' },
];
export const defaults = { light: 'medium', temperature: 'warm', care: 'weekly' };
export const themes = {
  studio: { name: 'Warm studio', wall: '#f1e5d2', shelf: '#b98c69', glow: '#fff7db' },
  nordic: { name: 'Nordic calm', wall: '#e0e8e5', shelf: '#93aaa2', glow: '#f8ffef' },
  dusk: { name: 'Midnight nook', wall: '#303f43', shelf: '#71867c', glow: '#e6d7b0' },
};
export function parsePrompt(text, current = defaults) {
  const preferences = { ...current };
  const recognized = [];
  const words = text.replace(/[-‐‑–—]/g, ' ').replace(/\s+/g, ' ');
  const rules = [
    ['light', 'direct', /\b(direct sun|direct sunlight|sunny|south[- ]facing)\b/i],
    ['light', 'low', /\b(low (?:indirect(?: light)?|light)|dim|shady|north[- ]facing)\b/i],
    ['light', 'medium', /\b(indirect light|bright indirect|medium light|filtered light)\b/i],
    ['temperature', 'cool', /\b(cool|chilly)\b/i],
    ['temperature', 'warm', /\b(warm|heated)\b/i],
    ['care', 'fortnightly', /\b(low maintenance|busy|fortnightly|every (?:two|2|1 (?:to )?2) weeks)\b/i],
    ['care', 'weekly', /\b(weekly|hands[- ]on)\b/i],
  ];
  // First match per category wins; direct sun takes priority over other light cues.
  for (const [key, value, pattern] of rules) {
    if (!recognized.includes(key) && pattern.test(words)) {
      preferences[key] = value;
      recognized.push(key);
    }
  }
  return { preferences, recognized };
}
export function recommend(preferences) {
  return plants.filter(plant => ['light', 'temperature', 'care'].every(key => plant[key].includes(preferences[key])));
}
export function growthAt(week) {
  const safeWeek = Number.isFinite(week) ? Math.min(8, Math.max(0, Math.floor(week))) : 0;
  return { week: safeWeek, coverage: 18 + safeWeek * 8, scale: 0.55 + safeWeek * 0.075 };
}
export function previewDescription({ theme, vessel, planting, accent, week }) {
  const names = { veins: 'nerve plants', fern: 'ferns', round: 'round-leaf plants', moss: 'a moss-only garden' };
  const accents = { stone: 'river stones', sand: 'pale sand', bark: 'bark chips' };
  return `${themes[theme].name} room, ${vessel === 'dome' ? 'domed' : 'round'} glass terrarium with ${names[planting]}, ${accents[accent]}, and ${growthAt(week).coverage}% illustrative moss coverage at week ${growthAt(week).week}.`;
}
