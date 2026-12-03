import { options } from "./kit.js";

export const designs = [
  { name: "Fern crossing", designer: "Maya Tan", style: "Woodland", description: "A fern-lined path, a tiny bridge, a quieter corner of the world.", kit: { vessel: "bowl", plant: "fern", ground: "bark", miniature: "bridge" } },
  { name: "Lantern garden", designer: "Amir Lee", style: "Zen", description: "Soft moss, pale sand and a little lantern beneath glass.", kit: { vessel: "dome", plant: "moss", ground: "sand", miniature: "lantern" } },
  { name: "Veined grove", designer: "Jules Lim", style: "Colourful", description: "Pink-veined leaves and slate, composed like a miniature forest.", kit: { vessel: "dome", plant: "fittonia", ground: "slate", miniature: "none" } },
  { name: "Quiet dunes", designer: "Nora Chen", style: "Zen", description: "A soft moss island on pale sand. A little breathing space for your desk.", kit: { vessel: "bowl", plant: "moss", ground: "sand", miniature: "none" } },
  { name: "Woodland retreat", designer: "Maya Tan", style: "Woodland", description: "Fern fronds rise from a woodland floor, sheltered beneath a glass dome.", kit: { vessel: "dome", plant: "fern", ground: "bark", miniature: "none" } },
  { name: "Rosewood trail", designer: "Jules Lim", style: "Colourful", description: "Vivid nerve-plant leaves and a footbridge over warm bark.", kit: { vessel: "bowl", plant: "fittonia", ground: "bark", miniature: "bridge" } },
  { name: "Moss sanctuary", designer: "Amir Lee", style: "Zen", description: "A mossy clearing with a stone lantern and dark slate under glass.", kit: { vessel: "bowl", plant: "moss", ground: "slate", miniature: "lantern" } },
  { name: "Fernlight", designer: "Nora Chen", style: "Woodland", description: "A bright sandy floor, graceful ferns and a tiny lantern to find your way.", kit: { vessel: "bowl", plant: "fern", ground: "sand", miniature: "lantern" } },
  { name: "Blush oasis", designer: "Jules Lim", style: "Colourful", description: "Colourful leaves meet pale sand in a simple, open glass bowl.", kit: { vessel: "bowl", plant: "fittonia", ground: "sand", miniature: "none" } },
  { name: "Forest passage", designer: "Maya Tan", style: "Woodland", description: "Follow a footbridge through ferns and slate in your own glasshouse.", kit: { vessel: "dome", plant: "fern", ground: "slate", miniature: "bridge" } },
  { name: "Stillwater bridge", designer: "Amir Lee", style: "Zen", description: "A tiny bridge crosses a cushion-moss landscape framed by slate.", kit: { vessel: "dome", plant: "moss", ground: "slate", miniature: "bridge" } },
  { name: "Ruby lantern", designer: "Nora Chen", style: "Colourful", description: "Richly veined leaves, warm bark and a stone lantern under a glass dome.", kit: { vessel: "dome", plant: "fittonia", ground: "bark", miniature: "lantern" } },
].map(design => ({ ...design, id: design.name.toLowerCase().replaceAll(" ", "-") }));

export const sellers = [
  { id: "moss", name: "Moss & Matter", location: "Singapore", delivery: "3–5 working days", extra: 0 },
  { id: "glass", name: "The Glass Garden", location: "Singapore", delivery: "2–3 working days", extra: 8 },
];
export const money = amount => "S$" + amount.toFixed(2);
export function marketplaceSale(kit, seller) {
  const total = Math.round((Object.entries(kit).reduce((sum, [field, value]) => sum + options[field][value][1], 0) + seller.extra) * 100);
  const designer = Math.round(total * .15);
  const platform = Math.round(total * .10);
  return { total, designer, platform, seller: total - designer - platform };
}
export function browseDesigns({ query = "", plant = "", vessel = "", style = "", price = "", sort = "featured" } = {}) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = designs.filter(design => {
    const amount = marketplaceSale(design.kit, sellers[0]).total / 100;
    const searchable = [design.name, design.designer, design.description, design.style,
      ...Object.entries(design.kit).flatMap(([field, value]) => [value, options[field][value][0]])].join(" ").toLowerCase();
    return terms.every(term => searchable.includes(term)) &&
      (!plant || design.kit.plant === plant) && (!vessel || design.kit.vessel === vessel) &&
      (!style || design.style === style) &&
      (!price || (price === "under55" ? amount < 55 : price === "55to65" ? amount >= 55 && amount <= 65 : amount > 65));
  });
  if (sort === "price-low" || sort === "price-high") {
    results.sort((a, b) => (marketplaceSale(a.kit, sellers[0]).total - marketplaceSale(b.kit, sellers[0]).total) * (sort === "price-low" ? 1 : -1));
  } else if (sort === "name") results.sort((a, b) => a.name.localeCompare(b.name));
  return results;
}
