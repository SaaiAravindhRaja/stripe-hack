import { options } from "./kit.js";
import { recommend } from "./model.js";

const looks = {
  woodland: { plant: "fern", ground: "bark" },
  minimal: { plant: "moss", ground: "sand" },
  colourful: { plant: "fittonia", ground: "slate" },
  any: { plant: "fern", ground: "slate" },
};

const placement = {
  direct: "Direct sun can overheat the glass. Try a spot with filtered daylight, then update your light answer.",
  dark: "Try a spot closer to a bright window, out of direct sun, or add a plant grow light. Then update your light answer.",
};

export function matchTerrarium(answers) {
  const look = looks[answers.style];
  const matches = recommend(answers).filter(({ id }) => Object.hasOwn(options.plant, id));
  const plant = matches.find(({ id }) => id === look.plant) ?? matches[0];
  if (!plant) {
    return {
      guidance: placement[answers.light] ??
        "Choose a spot with a steadier indoor temperature, away from hot windows and cold draughts, then update your answers.",
    };
  }

  const vessel = plant.id === "fern" ? "bowl" : "dome";
  return {
    kit: { vessel, plant: plant.id, ground: look.ground },
    choseForConditions: answers.style !== "any" && plant.id !== look.plant,
    reason: vessel === "dome"
      ? "The glass dome helps retain the humidity this planting prefers."
      : "The open bowl makes it easy to check moisture and trim the fern each week.",
    care: plant.note,
  };
}
