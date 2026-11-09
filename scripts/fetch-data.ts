import type { PokemonResponse, TypeResponse } from "../src/lib/pokeapi";
import { mkdir, writeFile } from "node:fs/promises";
const base = "https://pokeapi.co/api/v2";
async function get<T>(path: string): Promise<T> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(`${base}/${path}`);
      if (!response.ok) throw new Error(`${path}: ${response.status}`);
      return (await response.json()) as T;
    } catch (error) {
      if (attempt === 2) throw error;
    }
  }
  throw new Error("Request attempts exhausted");
}
async function main() {
  const pokemon = [];
  // Bounded batches avoid overwhelming the public API. Raise this limit to expand the dex.
  const limit = 151;
  await mkdir("public/sprites", { recursive: true });
  for (let start = 1; start <= limit; start += 8) {
    const batch = await Promise.all(
      Array.from(
        { length: Math.min(8, limit - start + 1) },
        async (_, offset) => {
          const p = await get<PokemonResponse>(`pokemon/${start + offset}`);
          const sprite = await fetch(p.sprites.front_default);
          if (!sprite.ok) throw new Error(`Sprite ${p.id} failed`);
          await writeFile(
            `public/sprites/${p.id}.png`,
            Buffer.from(await sprite.arrayBuffer()),
          );
          return {
            id: p.id,
            name: p.name,
            types: p.types.map((t) => t.type.name),
            stats: p.stats.map((s) => ({
              name: s.stat.name,
              value: s.base_stat,
            })),
            height: p.height,
            weight: p.weight,
            abilities: p.abilities.map((a) => a.ability.name),
          };
        },
      ),
    );
    pokemon.push(...batch);
    console.log(`Cached ${pokemon.length}/${limit}`);
  }
  const types = await Promise.all(
    Array.from({ length: 18 }, (_, i) => get<TypeResponse>(`type/${i + 1}`)),
  );
  const chart = Object.fromEntries(
    types.map((t) => [
      t.name,
      {
        double: t.damage_relations.double_damage_from.map((x) => x.name),
        half: t.damage_relations.half_damage_from.map((x) => x.name),
        zero: t.damage_relations.no_damage_from.map((x) => x.name),
      },
    ]),
  );
  await writeFile(
    "public/data/pokedex.json",
    JSON.stringify({ pokemon, chart }),
  );
  console.log("PokéAPI snapshot and sprites saved.");
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
