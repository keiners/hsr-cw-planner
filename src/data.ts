import type { GameData } from "./types";

const DATA_URL = "/data/currency-wars.json.gz.b64";

async function decompressBase64Gzip(encoded: string): Promise<GameData> {
  if (!("DecompressionStream" in window)) {
    throw new Error("This browser does not support gzip decompression.");
  }

  const binary = atob(encoded.trim());
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  const stream = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).json() as Promise<GameData>;
}

export async function loadGameData(): Promise<GameData> {
  const response = await fetch(DATA_URL);
  if (!response.ok) {
    throw new Error(`Could not load game data (${response.status}).`);
  }
  return decompressBase64Gzip(await response.text());
}