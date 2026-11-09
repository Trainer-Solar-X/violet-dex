"use client";
/* Pokémon sprites are local pixel art; native img preserves crisp scaling. */
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Users,
  Search,
  ArrowRight,
  Plus,
  Check,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  X,
  Shield,
  Zap,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";
import { useDex } from "./dex-provider";
import {
  TYPES,
  displayName,
  dexNumber,
  type Pokemon,
  type PokemonType,
} from "@/lib/types";
import { analyzeTeam, defensiveMultiplier } from "@/lib/matchups";
export function Sprite({
  pokemon,
  className = "",
}: {
  pokemon: Pokemon;
  className?: string;
}) {
  return (
    <img
      className={`sprite ${className}`}
      src={`/sprites/${pokemon.id}.png`}
      width="96"
      height="96"
      alt={displayName(pokemon.name)}
      loading="lazy"
    />
  );
}
function Badge({ type }: { type: PokemonType }) {
  return (
    <span className={`badge type-${type}`}>
      <i />
      {displayName(type)}
    </span>
  );
}
function Badges({ pokemon }: { pokemon: Pokemon }) {
  return (
    <div className="badges">
      {pokemon.types.map((type) => (
        <Badge key={type} type={type} />
      ))}
    </div>
  );
}
function LoadGate() {
  const { error, retry } = useDex();
  return (
    <div className="state panel" role={error ? "alert" : "status"}>
      <span className="state-icon">{error ? "!" : "✦"}</span>
      <h2>{error ? "CONNECTION INTERRUPTED" : "BOOTING POKÉDEX..."}</h2>
      <p>{error || "Preparing your field guide. Just a moment."}</p>
      {error && (
        <button className="button" onClick={retry}>
          <RotateCcw size={16} /> Retry connection
        </button>
      )}
    </div>
  );
}
function AddButton({
  pokemon,
  compact = false,
}: {
  pokemon: Pokemon;
  compact?: boolean;
}) {
  const { ids, add, ready } = useDex();
  const selected = ids.includes(pokemon.id),
    full = ids.length === 6;
  return (
    <button
      className={compact ? "quick-add" : "button primary"}
      aria-label={
        selected
          ? `${displayName(pokemon.name)} is on your team`
          : full
            ? "Team full"
            : `Add ${displayName(pokemon.name)} to team`
      }
      disabled={!ready || selected || full}
      onClick={() => add(pokemon.id)}
    >
      {selected ? <Check size={18} /> : <Plus size={18} />}{" "}
      {!compact &&
        (selected ? "On your team" : full ? "Team is full" : "Add to team")}
    </button>
  );
}
function TeamStrip() {
  const { team } = useDex();
  return (
    <section className="team-strip panel">
      <div className="strip-title">
        <span className="eyebrow">YOUR PARTY</span>
        <strong>
          {team.length}
          <span> / 6</span>
        </strong>
      </div>
      <div className="mini-slots">
        {Array.from({ length: 6 }, (_, i) => (
          <Link
            key={i}
            href={team[i] ? `/pokemon/${team[i].id}` : "/team"}
            className={team[i] ? "mini-slot filled" : "mini-slot"}
            aria-label={
              team[i] ? displayName(team[i].name) : `Empty slot ${i + 1}`
            }
          >
            {team[i] ? <Sprite pokemon={team[i]} /> : <Plus size={18} />}
          </Link>
        ))}
      </div>
      <div className="strip-copy">
        A great team starts with balance.
        <small>Build your six. Know your weaknesses.</small>
      </div>
      <Link className="text-link" href="/team">
        Open team builder <ArrowRight size={17} />
      </Link>
    </section>
  );
}
export function Pokedex() {
  const { data, error } = useDex();
  const [query, setQuery] = useState(""),
    [type, setType] = useState("all");
  const filtered =
    data?.pokemon.filter(
      (p) =>
        (p.name.includes(query.toLowerCase().trim()) ||
          String(p.id) === query.trim().replace(/^#?0*/, "") ||
          dexNumber(p.id).includes(query.trim())) &&
        (type === "all" || p.types.includes(type as PokemonType)),
    ) ?? [];
  return (
    <>
      <div className="page-intro">
        <div>
          <div className="eyebrow">
            <span className="tiny-square" /> KANTO REGION · GENERATION 01
          </div>
          <h1>
            Small pixels.
            <br />
            <span>Big possibilities.</span>
          </h1>
          <p>
            Your original 151, all in one place. Find your favorites
            <br className="desktop" /> and build a team that’s ready for
            anything.
          </p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit" />
          <img src="/sprites/94.png" alt="" className="hero-gengar" />
          <span className="hero-tag">#094 / GENGAR</span>
          <span className="spark s1">✦</span>
          <span className="spark s2">+</span>
          <span className="spark s3">✧</span>
        </div>
      </div>
      <TeamStrip />
      <section className="dex-section">
        <div className="section-heading">
          <h2>
            <BookOpen size={20} /> THE POKÉDEX <span>001 — 151</span>
          </h2>
          <span className="muted">A little nostalgia. A lot to discover.</span>
        </div>
        <div className="filters">
          <label className="search">
            <Search size={19} />
            <input
              aria-label="Search Pokémon by name or number"
              placeholder="Search by name or number..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button aria-label="Clear search" onClick={() => setQuery("")}>
                <X size={16} />
              </button>
            )}
            <kbd>/ 151</kbd>
          </label>
          <label className="select">
            <SlidersHorizontal size={17} />
            <span className="sr-only">Filter by type</span>
            <select
              aria-label="Filter by type"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="all">All types</option>
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {displayName(t)}
                </option>
              ))}
            </select>
          </label>
          <span className="results">
            {data ? filtered.length : "—"} Pokémon
          </span>
        </div>
        {!data || error ? (
          <LoadGate />
        ) : filtered.length === 0 ? (
          <div className="state panel">
            <Search size={30} />
            <h2>NO SIGNAL FOUND</h2>
            <p>
              No Pokémon match your search. Try another name, number, or type.
            </p>
            <button
              className="button"
              onClick={() => {
                setQuery("");
                setType("all");
              }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="pokemon-grid">
            {filtered.map((p) => (
              <article className="pokemon-card" key={p.id}>
                <div className="card-top">
                  <span>{dexNumber(p.id)}</span>
                  <AddButton pokemon={p} compact />
                </div>
                <Link className="card-link" href={`/pokemon/${p.id}`}>
                  <div className={`sprite-stage glow-${p.types[0]}`}>
                    <Sprite pokemon={p} />
                    <div className="sprite-shadow" />
                  </div>
                  <h3>{displayName(p.name)}</h3>
                  <span className="card-arrow">
                    <ArrowRight size={17} />
                  </span>
                </Link>
                <Badges pokemon={p} />
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
function Analyzer() {
  const { data, team } = useDex();
  if (!data) return null;
  const rows = analyzeTeam(team, data.chart),
    threats = rows.filter((r) => r.affected.length >= 2);
  return (
    <section className="panel analyzer">
      <div className="section-heading">
        <h2>
          <Shield size={20} /> WEAKNESS RADAR
        </h2>
        <span className="live">
          <i /> LIVE ANALYSIS
        </span>
      </div>
      <p className="muted">
        Every attacking type. Every member. No blind spots.
      </p>
      <div className={`radar-summary ${threats.length ? "warning" : ""}`}>
        <Zap size={20} />
        <div>
          <strong>
            {!team.length
              ? "Your radar is on standby"
              : threats.length
                ? `${threats.length} shared ${threats.length === 1 ? "weakness" : "weaknesses"} detected`
                : "No shared weaknesses detected"}
          </strong>
          <p>
            {!team.length
              ? "Add a Pokémon to start analyzing your team."
              : "Highlighted types threaten two or more of your team members."}
          </p>
        </div>
      </div>
      <div className="matchup-grid">
        {rows.map(({ type, affected }) => (
          <div
            key={type}
            className={`matchup ${affected.length >= 2 ? "threat" : ""}`}
          >
            <div className="matchup-heading">
              <Badge type={type} />
              <strong>
                {affected.length}
                <span> / {team.length}</span>
              </strong>
            </div>
            <div className="meter">
              <span style={{ width: `${(affected.length / 6) * 100}%` }} />
            </div>
            {affected.length ? (
              <div className="affected">
                {affected.map(({ pokemon, multiplier }) => (
                  <Link href={`/pokemon/${pokemon.id}`} key={pokemon.id}>
                    {displayName(pokemon.name)}{" "}
                    <b className={multiplier === 4 ? "four" : ""}>
                      {multiplier}×
                    </b>
                  </Link>
                ))}
              </div>
            ) : (
              <small>{team.length ? "No members weak" : "Awaiting team"}</small>
            )}
          </div>
        ))}
      </div>
      <div className="analyzer-note">
        <span>2× WEAK</span>
        <span>4× VERY WEAK</span>
        <p>
          Modern type matchups only. Dual types multiply together; immunities
          take priority. Abilities, moves, and items are not included.
        </p>
      </div>
    </section>
  );
}
export function TeamBuilder() {
  const { data, error, team, remove, move, ready } = useDex();
  return (
    <>
      <div className="page-intro compact">
        <div>
          <div className="eyebrow">PARTY MANAGEMENT / 06 SLOTS</div>
          <h1>
            Your six.
            <br />
            <span>Your next adventure.</span>
          </h1>
          <p>Pick your partners. Check your blind spots. Find your balance.</p>
        </div>
        <div className="save-indicator">
          <i />
          {ready ? "SAVED ON THIS DEVICE" : "READING SAVED TEAM…"}
        </div>
      </div>
      {!data || error ? (
        <LoadGate />
      ) : (
        <>
          <div className="section-heading">
            <h2>
              <Users size={20} /> MY TEAM <span>{team.length} / 6</span>
            </h2>
            <Link href="/" className="text-link">
              Explore Pokédex <ArrowRight size={16} />
            </Link>
          </div>
          <div className="team-grid">
            {Array.from({ length: 6 }, (_, i) => {
              const p = team[i];
              return p ? (
                <article key={p.id} className="team-slot panel">
                  <div className="slot-header">
                    <span>SLOT 0{i + 1}</span>
                    <button
                      aria-label={`Remove ${displayName(p.name)}`}
                      onClick={() => remove(p.id)}
                    >
                      <X size={17} />
                    </button>
                  </div>
                  <Link href={`/pokemon/${p.id}`}>
                    <Sprite pokemon={p} />
                    <h3>{displayName(p.name)}</h3>
                  </Link>
                  <Badges pokemon={p} />
                  <div className="reorder">
                    <button
                      disabled={i === 0}
                      onClick={() => move(i, -1)}
                      aria-label={`Move ${displayName(p.name)} earlier`}
                    >
                      <ChevronLeft size={16} /> Earlier
                    </button>
                    <button
                      disabled={i === team.length - 1}
                      onClick={() => move(i, 1)}
                      aria-label={`Move ${displayName(p.name)} later`}
                    >
                      Later <ChevronRight size={16} />
                    </button>
                  </div>
                </article>
              ) : (
                <Link key={`empty-${i}`} href="/" className="team-slot empty">
                  <span className="slot-number">SLOT 0{i + 1}</span>
                  <span className="empty-plus">
                    <Plus size={28} />
                  </span>
                  <strong>Choose a Pokémon</strong>
                  <small>Every adventure needs a partner.</small>
                </Link>
              );
            })}
          </div>
          <Analyzer />
        </>
      )}
    </>
  );
}
export function PokemonDetails({ id }: { id: string }) {
  const { data, error, ids } = useDex();
  if (!data || error) return <LoadGate />;
  const p = data.pokemon.find(
    (p) => String(p.id) === id || p.name === id.toLowerCase(),
  );
  if (!p)
    return (
      <div className="state panel">
        <h1>POKÉMON NOT FOUND</h1>
        <p>This field guide contains Pokémon #001–#151.</p>
        <Link className="button" href="/">
          Return to Pokédex
        </Link>
      </div>
    );
  const weaknesses = TYPES.map((type) => ({
    type,
    multiplier: defensiveMultiplier(type, p.types, data.chart),
  }));
  return (
    <>
      <Link href="/" className="back-link">
        <ArrowLeft size={16} /> Back to Pokédex
      </Link>
      <div className="detail-layout">
        <section className="detail-portrait panel">
          <div className="eyebrow">KANTO FIELD RECORD / {dexNumber(p.id)}</div>
          <div className={`detail-sprite glow-${p.types[0]}`}>
            <Sprite pokemon={p} />
          </div>
          <div className="detail-pagination">
            {p.id > 1 ? (
              <Link href={`/pokemon/${p.id - 1}`}>
                <ChevronLeft size={16} /> {dexNumber(p.id - 1)}
              </Link>
            ) : (
              <span />
            )}
            {p.id < 151 && (
              <Link href={`/pokemon/${p.id + 1}`}>
                {dexNumber(p.id + 1)} <ChevronRight size={16} />
              </Link>
            )}
          </div>
        </section>
        <section className="detail-info">
          <div className="eyebrow">POKÉMON / {dexNumber(p.id)}</div>
          <h1>{displayName(p.name)}</h1>
          <Badges pokemon={p} />
          <div className="measurements">
            <div>
              <span>HEIGHT</span>
              <strong>{p.height / 10} m</strong>
            </div>
            <div>
              <span>WEIGHT</span>
              <strong>{p.weight / 10} kg</strong>
            </div>
            <div>
              <span>ABILITIES</span>
              <strong>{p.abilities.map(displayName).join(" / ")}</strong>
            </div>
          </div>
          <AddButton pokemon={p} />
          <p className="muted">
            {ids.includes(p.id)
              ? "Ready for adventure. Manage your party in the team builder."
              : ids.length === 6
                ? "All six slots are occupied. Remove a member in the team builder."
                : `${6 - ids.length} team slots available. Your team is saved on this device.`}
          </p>
          <Link className="text-link" href="/team">
            View your team <ArrowRight size={16} />
          </Link>
        </section>
        <section className="panel stats">
          <h2>BASE STATS</h2>
          {p.stats.map((s) => (
            <div className="stat-row" key={s.name}>
              <span>{displayName(s.name)}</span>
              <b>{s.value}</b>
              <div>
                <i style={{ width: `${(s.value / 255) * 100}%` }} />
              </div>
            </div>
          ))}
          <div className="stat-total">
            <span>BASE STAT TOTAL</span>
            <strong>{p.stats.reduce((sum, s) => sum + s.value, 0)}</strong>
          </div>
        </section>
        <section className="panel defense">
          <h2>DEFENSIVE MATCHUPS</h2>
          <p className="muted">Combined typing · current type chart</p>
          {[
            {
              title: "Weak to",
              rows: weaknesses.filter((r) => r.multiplier > 1),
            },
            {
              title: "Resists",
              rows: weaknesses.filter(
                (r) => r.multiplier > 0 && r.multiplier < 1,
              ),
            },
            {
              title: "Immune to",
              rows: weaknesses.filter((r) => r.multiplier === 0),
            },
          ].map((group) => (
            <div className="defense-group" key={group.title}>
              <h3>{group.title}</h3>
              <div>
                {group.rows.length ? (
                  group.rows.map((r) => (
                    <span key={r.type}>
                      <Badge type={r.type} />
                      <b>{r.multiplier}×</b>
                    </span>
                  ))
                ) : (
                  <span className="muted">None</span>
                )}
              </div>
            </div>
          ))}
          <small className="muted">
            Type matchups only; abilities and items do not apply.
          </small>
        </section>
      </div>
    </>
  );
}
