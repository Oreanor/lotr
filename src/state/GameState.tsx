import { createContext, useContext, useState, type ReactNode } from "react";
import * as G from "@/game";
import type { DeathCause, StatBonus } from "@/game";

// The shared game-model state, grouped in one store so the map component and its
// domain hooks read/write it through context instead of threading dozens of
// props. State is migrated here slice by slice; anything not yet moved still
// lives in the map component.
//
// Everything here re-renders together (a single context value), which matches
// the old single-component behaviour — the win is organisational, not perf.
function useGameStateStore() {
  // Snapshot of a saved game (if any), read once. Seeds every slice below so an
  // accidental reload resumes from the last stop/town.
  const [initialSave] = useState(G.loadSave);

  // --- Lifetime tallies: accumulated for the stats panel and persisted. Also a
  // few gate the world (which bosses are down, where the party has been). ---
  const [defeatedBosses, setDefeatedBosses] = useState<Set<string>>(
    () => new Set(initialSave?.defeatedBosses ?? []),
  );
  const [visitedLocationIds, setVisitedLocationIds] = useState<Set<number>>(
    () => new Set(initialSave?.visitedLocationIds ?? []),
  );
  const [enemiesKilled, setEnemiesKilled] = useState<number>(initialSave?.enemiesKilled ?? 0);
  const [defeatedEnemyIcons, setDefeatedEnemyIcons] = useState<Set<string>>(
    () => new Set(initialSave?.defeatedEnemyIcons ?? []),
  );
  const [maxPartySize, setMaxPartySize] = useState<number>(
    initialSave?.maxPartySize ?? (initialSave?.party?.length ?? G.DEFAULT_PARTY.length),
  );
  const [metCharacterIds, setMetCharacterIds] = useState<Set<string>>(
    () => new Set(initialSave?.metCharacterIds ?? []),
  );

  // --- Character model: the roster, the Ring-bearer, and each hero's items,
  // experience, stat points, health, and shared food. ---
  const [party, setParty] = useState<string[]>(initialSave?.party ?? G.DEFAULT_PARTY);
  const [bearerId, setBearerId] = useState(initialSave?.bearerId ?? G.RING_BEARER_ID);
  const [foundItems, setFoundItems] = useState<string[]>(initialSave?.foundItems ?? []);
  const [equippedItems, setEquippedItems] = useState<Record<string, string>>(
    initialSave?.equippedItems ?? {},
  );
  const [expById, setExpById] = useState<Record<string, number>>(initialSave?.expById ?? {});
  const [statBonusById, setStatBonusById] = useState<Record<string, StatBonus>>(
    initialSave?.statBonusById ?? {},
  );
  const [hpById, setHpById] = useState<Record<string, number>>(initialSave?.hpById ?? {});
  const [deathCauseById, setDeathCauseById] = useState<Record<string, DeathCause>>(
    initialSave?.deathCauseById ?? {},
  );
  const [food, setFood] = useState(initialSave?.food ?? G.INITIAL_FOOD_DAYS);

  return {
    initialSave,
    defeatedBosses,
    setDefeatedBosses,
    visitedLocationIds,
    setVisitedLocationIds,
    enemiesKilled,
    setEnemiesKilled,
    defeatedEnemyIcons,
    setDefeatedEnemyIcons,
    maxPartySize,
    setMaxPartySize,
    metCharacterIds,
    setMetCharacterIds,
    party,
    setParty,
    bearerId,
    setBearerId,
    foundItems,
    setFoundItems,
    equippedItems,
    setEquippedItems,
    expById,
    setExpById,
    statBonusById,
    setStatBonusById,
    hpById,
    setHpById,
    deathCauseById,
    setDeathCauseById,
    food,
    setFood,
  };
}

export type GameState = ReturnType<typeof useGameStateStore>;

const GameStateContext = createContext<GameState | null>(null);

export function GameStateProvider({ children }: { children: ReactNode }) {
  const value = useGameStateStore();
  return <GameStateContext.Provider value={value}>{children}</GameStateContext.Provider>;
}

// Access the shared game-model state. Must be called under a <GameStateProvider>.
export function useGameState(): GameState {
  const ctx = useContext(GameStateContext);
  if (!ctx) {
    throw new Error("useGameState must be used within a GameStateProvider");
  }
  return ctx;
}
