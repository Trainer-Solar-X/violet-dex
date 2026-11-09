export const TYPES = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
] as const;
export type PokemonType = (typeof TYPES)[number];
export interface Pokemon {
  id: number;
  name: string;
  types: PokemonType[];
  stats: { name: string; value: number }[];
  height: number;
  weight: number;
  abilities: string[];
}
export type TypeChart = Record<
  PokemonType,
  { double: PokemonType[]; half: PokemonType[]; zero: PokemonType[] }
>;
export interface PokedexData {
  pokemon: Pokemon[];
  chart: TypeChart;
}
export const displayName = (name: string) =>
  name.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());
export const dexNumber = (id: number) => `#${String(id).padStart(3, "0")}`;
