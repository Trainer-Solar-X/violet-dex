# Violet Dex

A purple handheld-inspired Pokédex and team lab built with Next.js App Router, React, TypeScript, and Tailwind CSS. Explore Kanto’s original 151, assemble a six-member party, and inspect every defensive type matchup.

## Run locally

Use Node.js 22.13+ (or Node.js 24 LTS) and npm.

```sh
npm install
npm run dev
```

Open http://127.0.0.1:3000. For a production server, run `npm run build` then `npm start`.

On Windows PowerShell with scripts disabled, use `npm.cmd` and `npx.cmd` in place of `npm` and `npx`. No environment variables or API keys are needed.

## Demo flow

1. Search for `Charizard`, `6`, or `#006`, then open its details.
2. Add Charizard and Butterfree to your team.
3. Open **My team**. Rock threatens both members at **4×**, and shared threats are highlighted.
4. Use **Earlier / Later** to change the party order and **×** to remove a member. These are real buttons usable with Tab and Enter, including on mobile.
5. Refresh: the party order persists in localStorage. A full party disables additions; duplicates are prevented.

## Read the code

- `src/lib/matchups.ts`: pure defensive multiplier and team analysis functions. Each attacking type is multiplied against both defensive types. Immunity yields zero; opposing 2× and ½× modifiers yield neutral damage. Counts represent affected members, not summed multipliers.
- `src/components/dex-provider.tsx`: one cached dataset request, shared party state, storage hydration and validation, six-member limits, and mutations. Hydration completes before writes so a saved party is not overwritten on first render.
- `src/components/screens.tsx`: Pokédex search/filter, detail screen, six-slot party controls, and live weakness radar.
- `src/lib/types.ts` and `src/lib/pokeapi.ts`: application models and typed upstream responses.
- `scripts/fetch-data.ts`: reproducible PokéAPI snapshot generation with bounded concurrency and retries.
- `src/app/`: thin route entries and global handheld styling.

## Data and scope

Data and sprites come from [PokéAPI](https://pokeapi.co/docs/v2). A checked-in, normalized snapshot and 151 local sprites keep demos fast and independent of upstream availability. The browser fetches `/data/pokedex.json` once per session; filtering and navigation do not make requests per card. To refresh from the API:

```sh
npm run data:refresh
```

The roster is Generation I, but typings and the 18-type chart use **modern matchups**, including Fairy and Steel. Analysis is limited to types; abilities, moves, items, and battle conditions are excluded. Expansion starts with the import limit in the fetch script and the saved-ID validation in the provider. Teams are unique Pokémon IDs in one localStorage record (`violet-dex-team-v1`), scoped to this browser and origin. Accounts, databases, and sharing are intentionally deferred.

## Verify

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Six focused logic tests cover 4× damage, immunity, neutral cancellation, quarter resistance, member counts, and an empty party.

For the browser demo test, start the app, then in another terminal:

```sh
npx playwright install chromium
npm run test:e2e
```

The browser test covers search, details, adding, shared weaknesses, refresh persistence, reordering, removal, mobile overflow, empty results, filters, the six-member limit, keyboard controls, and a failed data request followed by retry. It saves desktop and mobile screenshots under `tests/`. If browsers must be stored inside this workspace on Windows, set `$env:PLAYWRIGHT_BROWSERS_PATH="$PWD/.playwright"` before both installation and the test command.

Silkscreen font: [Google Fonts / SIL Open Font License](https://fonts.google.com/specimen/Silkscreen/license). Sprites and Pokémon belong to their respective owners. This is an unofficial fan-made portfolio project.
