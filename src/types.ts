export type BondType = "faction" | "school" | "independent";
export type CharacterCost = number | number[];
export type CharacterPosition = "onField" | "offField" | "both" | "unknown";
export type CharacterRole = "DPS" | "Support" | "Healer" | "Shield";

export interface Character {
  id: string;
  name: string;
  cost: CharacterCost;
  bonds: string[];
  costNote?: string;
  positioning?: CharacterPosition;
  /** Optional combat roles; a character can have one or two. */
  roles?: CharacterRole[];
  /** Optional Bonds the player can assign to this character instead of native Bonds. */
  selectableBonds?: string[];
  /** Set when this character is automatically added by another selectable character. */
  summonedBy?: string;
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