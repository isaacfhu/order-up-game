import * as scoreUtils from "./scoreUtils.ts";
import * as recipe from "./recipe.ts";

//types
type FruitType = { color: string; radius: number };

// constants
const FRUIT_TYPES: Record<string, FruitType> = {
  apple: { color: "red", radius: 30 },
  blueberry: { color: "blue", radius: 20 },
  orange: { color: "orange", radius: 30 },
  grape: { color: "purple", radius: 30 },
  coconut: { color: "saddlebrown", radius: 30 },
  cherry: { color: "crimson", radius: 30 },
};

// export

export function update(canvasW: number, canvasH: number) {}
