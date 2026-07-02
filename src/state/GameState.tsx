import { createContext, useContext, useState, type ReactNode } from "react";
import * as G from "@/game";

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
