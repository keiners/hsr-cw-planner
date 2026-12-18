export type BondType = "faction" | "school" | "independent";
export type CharacterCost = number | number[];
export type CharacterPosition = "onField" | "offField" | "both" | "unknown";

export interface Character {
  id: string;
  name: string;
  cost: CharacterCost;
  bonds: string[];
  costNote?: string;
  positioning?: CharacterPosition;
}

export interface BondThreshold {
  count: number;
  effect?: string;
}

export interface Bond {
  id: string;
  name: string;
  type: BondType;
  effect: string;
  members: string[];
  thresholds: BondThreshold[];
}

export interface GameData {
  version: string;
  season: string;
  characters: Character[];
  bonds: Bond[];
}

export type LineupLane = "onField" | "offField";

export interface Emblem {
  id: string;
  name: string;
  bondId: string;
}

export interface LineupSlot {
  characterId: string;
  lane: LineupLane;
  /** IDs of Emblems equipped to this character; reserved for a future feature. */
  emblemIds?: string[];
}