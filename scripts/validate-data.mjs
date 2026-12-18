import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const data = JSON.parse(readFileSync("public/data/currency-wars.json", "utf8"));

assert.equal(data.characters.length, 60, "Expected 60 named characters");
assert.equal(data.bonds.length, 34, "Expected 34 Bonds");

const characterIds = new Set(data.characters.map((character) => character.id));
const bondIds = new Set(data.bonds.map((bond) => bond.id));
assert.equal(characterIds.size, data.characters.length, "Character IDs must be unique");
assert.equal(bondIds.size, data.bonds.length, "Bond IDs must be unique");

for (const character of data.characters) {
  assert.ok(
    character.positioning === undefined || ["onField", "offField", "both", "unknown"].includes(character.positioning),
    `Invalid positioning on ${character.name}`,
  );
  assert.ok(character.roles === undefined || (character.roles.length >= 1 && character.roles.length <= 2), `Invalid role count on ${character.name}`);
  assert.ok(character.roles === undefined || character.roles.every((role) => ["DPS", "Support", "Healer", "Shield"].includes(role)), `Invalid role on ${character.name}`);
  for (const bondId of [...character.bonds, ...(character.selectableBonds ?? [])]) {
    assert.ok(bondIds.has(bondId), `Unknown Bond ${bondId} on ${character.name}`);
  }
  if (character.summonedBy) {
    assert.ok(characterIds.has(character.summonedBy), `Unknown summoner ${character.summonedBy} on ${character.name}`);
    assert.notEqual(character.summonedBy, character.id, `Character cannot summon itself: ${character.name}`);
  }
}

for (const bond of data.bonds) {
  assert.equal(new Set(bond.members).size, bond.members.length, `Duplicate member in ${bond.name}`);
  for (const characterId of bond.members) {
    assert.ok(characterIds.has(characterId), `Unknown character ${characterId} in ${bond.name}`);
    assert.ok(
      data.characters.find((character) => character.id === characterId).bonds.includes(bond.id),
      `Membership mismatch: ${characterId} is in ${bond.name}, but character does not list the Bond`,
    );
  }
  const counts = bond.thresholds.map((threshold) => threshold.count);
  assert.ok(counts.every((count) => Number.isInteger(count) && count > 0), `Invalid threshold in ${bond.name}`);
  assert.deepEqual(counts, [...counts].sort((a, b) => a - b), `Thresholds must be sorted in ${bond.name}`);
}

console.log(`Validated ${data.characters.length} characters and ${data.bonds.length} Bonds.`);
