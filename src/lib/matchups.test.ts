import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { defensiveMultiplier, analyzeTeam } from "./matchups";
import type { PokedexData } from "./types";
const { chart, pokemon } = JSON.parse(
  readFileSync("public/data/pokedex.json", "utf8"),
) as PokedexData;
test("Charizard takes 4x Rock damage", () =>
  assert.equal(defensiveMultiplier("rock", ["fire", "flying"], chart), 4));
test("Ground immunity wins over Electric weakness", () =>
  assert.equal(
    defensiveMultiplier("ground", ["electric", "flying"], chart),
    0,
  ));
test("opposing Water multipliers cancel to neutral", () =>
  assert.equal(defensiveMultiplier("water", ["fire", "grass"], chart), 1));
test("dual resistance can reduce damage to one quarter", () =>
  assert.equal(defensiveMultiplier("grass", ["fire", "flying"], chart), 0.25));
test("counts members rather than multiplying weakness counts", () => {
  const team = pokemon.filter((p) => [6, 12].includes(p.id));
  assert.equal(
    analyzeTeam(team, chart).find((row) => row.type === "rock")?.affected
      .length,
    2,
  );
});
test("empty team has no weaknesses", () =>
  assert.ok(analyzeTeam([], chart).every((row) => row.affected.length === 0)));
