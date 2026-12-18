import type { GameData } from "./types";

const DATA_URL = "/data/currency-wars.json";

export async function loadGameData(): Promise<GameData> {
  const response = await fetch(DATA_URL);
  if (!response.ok) {
    throw new Error(`Could not load game data (${response.status}).`);
  }
  return response.json() as Promise<GameData>;
}