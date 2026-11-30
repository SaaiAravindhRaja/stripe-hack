import listings from "./listings.json" with { type: "json" };
export const options = {
  vessel: { bowl: ["Glass bowl", 38], dome: ["Glass dome", 48] },
  plant: {
    fern: ["Button fern", 12],
    moss: ["Cushion moss", 8],
    fittonia: ["Nerve plant", 10],
  },
  ground: { slate: ["Slate", 4], sand: ["Pale sand", 2], bark: ["Bark", 3] },
};
export const initialKit = { vessel: "bowl", plant: "fern", ground: "slate" };

const keywords = {
  vessel: { bowl: /\b(bowl|round|sphere)\b/i, dome: /\b(dome|cloche)\b/i },
  plant: {
    fern: /\bferns?\b/i,
    moss: /\bmoss\b/i,
    fittonia: /\b(fittonia|nerve plant)\b/i,
  },
  ground: {
    slate: /\b(slate|rocks?|stones?)\b/i,
    sand: /\bsand(y)?\b/i,
    bark: /\b(bark|wood)\b/i,
  },
};
const styles = [
  { words: /\b(minimal(?:ist)?|simple|zen|calm|peaceful)\b/i, kit: { vessel: "bowl", plant: "moss", ground: "sand" } },
  { words: /\b(woodland|forest|lush|wild|rustic|jungle)\b/i, kit: { vessel: "dome", plant: "fern", ground: "bark" } },
  { words: /\b(pretty|prettier|beautiful|elegant|lovely|cute|surprise me)\b/i, kit: { vessel: "dome", plant: "fittonia", ground: "sand" } },
];

export function configure(text, current) {
  const style = styles.find(({ words }) => words.test(text));
  const kit = { ...current };
  const applied = [];
  for (const [field, rules] of Object.entries(keywords)) {
    const matches = Object.keys(rules).filter((key) => rules[key].test(text));
    const choice = matches.length === 1 ? matches[0] : undefined;
    const selected = matches.length ? choice : style?.kit[field];
    if (selected) {
      kit[field] = selected;
      applied.push(options[field][selected][0]);
    }
  }
  return { kit, applied };
}
export function offer(kit) {
  const sku = [kit.vessel, kit.plant, kit.ground].join("-");
  const listing = listings[sku];
  if (
    listing &&
    /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9_]+$/.test(listing.url) &&
    Number.isFinite(listing.sgd) &&
    listing.sgd > 0
  )
    return { price: listing.sgd, url: listing.url };
  return {
    price: Object.keys(kit).reduce(
      (sum, field) => sum + options[field][kit[field]][1],
      0,
    ),
    url: null,
  };
}
