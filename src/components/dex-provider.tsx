"use client";
// Browser storage is an external system; hydrate once after server rendering.
/* eslint-disable react-hooks/set-state-in-effect */
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Users, AudioLines, ArrowUpRight } from "lucide-react";
import type { PokedexData, Pokemon } from "@/lib/types";
const STORAGE_KEY = "violet-dex-team-v1";
interface DexState {
  data: PokedexData | null;
  error: string;
  team: Pokemon[];
  ids: number[];
  ready: boolean;
  notice: string;
  retry: () => void;
  add: (id: number) => void;
  remove: (id: number) => void;
  move: (index: number, direction: number) => void;
}
const Context = createContext<DexState | null>(null);
let dataPromise: Promise<PokedexData> | undefined;
function loadData() {
  return (dataPromise ??= fetch("/data/pokedex.json")
    .then((r) => {
      if (!r.ok) throw new Error("The Pokédex could not be loaded.");
      return r.json() as Promise<PokedexData>;
    })
    .catch((error) => {
      dataPromise = undefined;
      throw error;
    }));
}
export function DexProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PokedexData | null>(null),
    [error, setError] = useState(""),
    [ids, setIds] = useState<number[]>([]),
    [ready, setReady] = useState(false),
    [notice, setNotice] = useState(""),
    [attempt, setAttempt] = useState(0);
  const path = usePathname();
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 5000);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    let active = true;
    loadData()
      .then((d) => {
        if (active) setData(d);
      })
      .catch(() => {
        if (active)
          setError(
            "Signal lost. We couldn’t load the Pokédex. Please try again.",
          );
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem(STORAGE_KEY) ?? "[]",
      );
      if (Array.isArray(saved))
        setIds(
          [
            ...new Set(
              saved.filter(
                (id): id is number =>
                  Number.isInteger(id) && id >= 1 && id <= 151,
              ),
            ),
          ].slice(0, 6),
        );
    } catch {
      setNotice("Your saved team could not be read. Start a new team below.");
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      setNotice(
        "Browser storage is unavailable. Your team will last for this session.",
      );
    }
  }, [ids, ready]);
  const team = ids.flatMap(
    (id) => data?.pokemon.find((p) => p.id === id) ?? [],
  );
  const add = (id: number) => {
    if (!ready) return;
    if (ids.includes(id)) {
      setNotice("Already on your team.");
      return;
    }
    if (ids.length >= 6) {
      setNotice("Your team is full. Remove a member to make room.");
      return;
    }
    setIds((current) =>
      current.includes(id) || current.length >= 6 ? current : [...current, id],
    );
    setNotice(
      `${data?.pokemon.find((p) => p.id === id)?.name ?? "Pokémon"} added to your team.`,
    );
  };
  const remove = (id: number) => {
    setIds((current) => current.filter((value) => value !== id));
    setNotice("Pokémon removed from your team.");
  };
  const move = (index: number, direction: number) => {
    setIds((current) => {
      const next = [...current],
        target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setNotice("Team order updated.");
  };
  return (
    <Context.Provider
      value={{
        data,
        error,
        team,
        ids,
        ready,
        notice,
        retry: () => {
          setError("");
          setAttempt((x) => x + 1);
        },
        add,
        remove,
        move,
      }}
    >
      <header className="topbar">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            ✦
          </span>{" "}
          VIOLET
          <span className="brand-light">DEX</span>
          <small>FIELD SYSTEM / V.01</small>
        </Link>
        <nav aria-label="Main navigation">
          <Link
            className={
              path === "/" || path.startsWith("/pokemon") ? "active" : ""
            }
            href="/"
          >
            <BookOpen size={17} /> Pokédex
          </Link>
          <Link className={path === "/team" ? "active" : ""} href="/team">
            <Users size={17} /> My team{" "}
            <span className="nav-count">{ids.length}/6</span>
          </Link>
        </nav>
        <span className="connection">
          <i /> SYSTEM ONLINE
        </span>
      </header>
      <main>{children}</main>
      <footer>
        <span>
          <AudioLines size={16} /> BUILT FOR THE JOURNEY.
        </span>
        <span>
          Original 151 · Data & sprites by{" "}
          <a href="https://pokeapi.co/" target="_blank" rel="noreferrer">
            PokéAPI <ArrowUpRight size={12} />
          </a>
        </span>
        <span>A fan-made project. Pokémon © Nintendo.</span>
      </footer>
      <div
        role="status"
        aria-live="polite"
        className={notice ? "toast" : "sr-only"}
      >
        {notice}
      </div>
    </Context.Provider>
  );
}
export function useDex() {
  const value = useContext(Context);
  if (!value) throw new Error("DexProvider is missing");
  return value;
}
