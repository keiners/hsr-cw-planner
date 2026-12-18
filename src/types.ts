export type BondType = "faction" | "school" | "independent";
export type CharacterCost = number | number[];

export interface Character {
  id: string;
  name: string;
  cost: CharacterCost;
  bonds: string[];
  costNote?: string;
  /** Reserved for future Emblem-granted bonds. */
  emblemBonds?: string[];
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

export interface LineupSlot {
  characterId: string;
  lane: LineupLane;
  /** Reserved for future equipped Emblems. */
  emblemBonds?: string[];
}