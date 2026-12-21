import { votingsType } from "./types/votingsService.js";
import { personListType } from "./types/personListService.js";
// will add more types later

const types = { votings: votingsType, personList: personListType }; // will add more types later

export function getType(name) {
  if (typeof name !== "string" || !Object.hasOwn(types, name)) {
    throw new Error(`unknown type: ${name}`);
  }
  return types[name];
}