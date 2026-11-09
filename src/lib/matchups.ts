import { TYPES, type PokemonType, type TypeChart, type Pokemon } from "./types";
/** Multiply both defensive typings. Immunity wins even when the other type is weak. */
export function defensiveMultiplier(
  attack: PokemonType,
  defense: PokemonType[],
  chart: TypeChart,
): number {
  return defense.reduce((value, type) => {
    const relations = chart[type];
    return (
      value *
      (relations.zero.includes(attack)
        ? 0
        : relations.double.includes(attack)
          ? 2
          : relations.half.includes(attack)
            ? 0.5
            : 1)
    );
  }, 1);
}
export function analyzeTeam(team: Pokemon[], chart: TypeChart) {
  return TYPES.map((type) => ({
    type,
    affected: team.flatMap((pokemon) => {
      const multiplier = defensiveMultiplier(type, pokemon.types, chart);
      return multiplier > 1 ? [{ pokemon, multiplier }] : [];
    }),
  }));
}
