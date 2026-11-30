import listings from "./listings.json" with { type: "json" };
export const options = {
  vessel: { bowl: ["Glass bowl", 38], dome: ["Glass dome", 48] },
  plant: {
    fern: ["Button fern", 12],
    moss: ["Cushion moss", 8],
    fittonia: ["Nerve plant", 10],
  },
  ground: { slate: ["Slate", 4], sand: ["Pale sand", 2], bark: ["Bark", 3] },
  miniature: { none: ["None", 0], bridge: ["Footbridge", 6], lantern: ["Stone lantern", 5] },
};
export const initialKit = { vessel: "bowl", plant: "fern", ground: "slate" };

export const landscapes = [
  { name: "Fern crossing", kit: { vessel: "bowl", plant: "fern", ground: "bark", miniature: "bridge" } },
  { name: "Lantern garden", kit: { vessel: "dome", plant: "moss", ground: "sand", miniature: "lantern" } },
  { name: "Veined grove", kit: { vessel: "dome", plant: "fittonia", ground: "slate", miniature: "none" } },
];

export function surpriseKit(current, random = Math.random) {
  const combinations = Object.entries(options).reduce((kits, [field, values]) =>
    kits.flatMap(kit => Object.keys(values).map(value => ({ ...kit, [field]: value }))), [{}]);
  // Change the planting each time so repeated demos produce a visibly different world.
  const choices = combinations.filter(kit => kit.plant !== current.plant);
  return choices[Math.floor(random() * choices.length)];
}

const keywords = {
  vessel: { bowl: /\b(bowl|round|sphere)\b/i, dome: /\b(dome|cloche)\b/i },
  miniature: { none: /\b(no miniature|no figurine|without a miniature)\b/i, bridge: /\b(footbridge|bridge)\b/i, lantern: /\blantern\b/i },
  plant: {
    fern: /\bferns?\b/i,
    moss: /\bmoss\b/i,
    fittonia: /\b(fittonia|nerve plant)\b/i,
  },
  ground: {
    slate: /\b(slate|rocks?|stones?(?!\s+lantern))\b/i,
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
  const input = text.toLowerCase();
  const landscape = landscapes.find(({ name }) => input.includes(name.toLowerCase()));
  const parts = landscape ? input.replace(landscape.name.toLowerCase(), "") : input;
  const style = landscape ?? styles.find(({ words }) => words.test(input));
  const kit = { ...current };
  const applied = [];
  for (const [field, rules] of Object.entries(keywords)) {
    const matches = Object.keys(rules).filter((key) => rules[key].test(parts));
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
  const listing = listings[kit.miniature && kit.miniature !== "none" ? sku + "-" + kit.miniature : sku];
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
