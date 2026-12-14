import { votingsType } from "./types/votings.js";
// will add more types later

const types = { votings: votingsType, /*more types*/}
// will add more types later

export function getType(name) {
  if (typeof name !== "string" || !Object.hasOwn(types, name)) {
    throw new Error(`unknown type: ${name}`);
  }
  return types[name];
}