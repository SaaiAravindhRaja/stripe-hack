import { options } from "./kit.js";
import { recommend } from "./model.js";

const looks = {
  woodland: { plant: "fern", ground: "bark" },
  minimal: { plant: "moss", ground: "sand" },
  colourful: { plant: "fittonia", ground: "slate" },
  any: { plant: "fern", ground: "slate" },
};

const lightIssues = {
  direct: {
    field: "light",
    reason: "Direct sun can overheat a glass terrarium.",
    guidance: "Try a spot with filtered daylight where sunbeams won’t hit the glass.",
  },
  dark: {
    field: "light",
    reason: "This spot gets too little light for the plants in our kits.",
    guidance: "Try a spot closer to a bright window, out of direct sun, or add a plant grow light.",
  },
};

export function checkPlacement({ light, temperature }) {
  if (Object.hasOwn(lightIssues, light)) return lightIssues[light];
  if (temperature === "outside") {
    return {
      field: "temperature",
      reason: "This spot is colder than 16°C or hotter than 28°C, outside the range for our kits.",
      guidance: "Choose a spot with a steadier indoor temperature, away from hot windows and cold draughts.",
    };
  }
  return null;
}

export function matchTerrarium(answers) {
  const issue = checkPlacement(answers);
  if (issue) return issue;

  const look = looks[answers.style];
  const matches = recommend(answers).filter(({ id }) => Object.hasOwn(options.plant, id));
  const plant = matches.find(({ id }) => id === look.plant) ?? matches[0];
  if (!plant) {
    return {
      reason: "We couldn’t match a kit to these conditions and your care routine.",
      guidance: "You can check another spot by editing your answers.",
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
