import { createContext, useContext, useState, type ReactNode } from "react";
import * as G from "@/game";
import type { DeathCause, Squad, StatBonus, TransportId } from "@/game";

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

  // ======================================================================
  // ENGINE STATE — generic party/RPG/journey model, reusable across games.
  // ======================================================================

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
  // The rest of the artifact-carrier model: the bearer's corruption tally
  // (persisted), a companion who fled with the Ring (rogueBearerId), and the
  // prior holder a replacement bearer must be chosen for (reclaimedFrom). The
  // latter two are runtime-only — they resolve within a session, never saved.
  const [ringWear, setRingWear] = useState(initialSave?.ringWear ?? 0);
  const [rogueBearerId, setRogueBearerId] = useState<string | null>(null);
  const [reclaimedFrom, setReclaimedFrom] = useState<string | null>(null);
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
  // Splinter squads left waiting on the map — each travels as a group the player
  // can switch to. The active squad is the live party; these are everyone else.
  const [squads, setSquads] = useState<Squad[]>(() => {
    if (initialSave?.squads) {
      return initialSave.squads;
    }
    // Migrate legacy per-companion drop points into one squad per cluster.
    const legacy = initialSave?.leftBehind ?? [];
    const groups: Squad[] = [];
    for (const member of legacy) {
      const group = groups.find(
        (g) => Math.hypot(g.point.x - member.point.x, g.point.y - member.point.y) < 30,
      );
      if (group) {
        group.members.push(member.id);
      } else {
        groups.push({ id: `squad-legacy-${groups.length}`, members: [member.id], point: member.point });
      }
    }
    return groups;
  });

  // --- Journey progress & transport: how many days the march has run and what
  // the party currently travels by (eagleSince = the day the Eagles joined). ---
  const [journeyDay, setJourneyDay] = useState(initialSave?.journeyDay ?? 0);
  const [transport, setTransport] = useState<TransportId | null>(initialSave?.transport ?? null);
  const [eagleSince, setEagleSince] = useState<number | null>(initialSave?.eagleSince ?? null);

  // ======================================================================
  // LOTR CONTENT — story flags specific to this game's script. Swap this whole
  // block (and the events that read it) to build a different game on the engine.
  // ======================================================================

  // One-time and progression state that gates events (who's been dealt with,
  // what's been found, how the wider war has turned).
  const [hasCloaks, setHasCloaks] = useState(initialSave?.hasCloaks ?? false);
  const [deadSummoned, setDeadSummoned] = useState<boolean>(initialSave?.deadSummoned ?? false);
  const [samCaughtUp, setSamCaughtUp] = useState<boolean>(initialSave?.samCaughtUp ?? false);
  const [grimaFled, setGrimaFled] = useState<boolean>(initialSave?.grimaFled ?? false);
  const [grimaSlain, setGrimaSlain] = useState<boolean>(initialSave?.grimaSlain ?? false);
  const [treebeardAtIsengard, setTreebeardAtIsengard] = useState<boolean>(
    initialSave?.treebeardAtIsengard ?? false,
  );
  const [osgiliathCacheFound, setOsgiliathCacheFound] = useState<boolean>(
    initialSave?.osgiliathCacheFound ?? false,
  );
  const [denethorMourned, setDenethorMourned] = useState<boolean>(
    initialSave?.denethorMourned ?? false,
  );
  const [enemyGrowth, setEnemyGrowth] = useState<StatBonus>(
    () => initialSave?.enemyGrowth ?? { strength: 0, defense: 0, intelligence: 0, luck: 0 },
  );
  const [corsairPeace, setCorsairPeace] = useState<boolean>(initialSave?.corsairPeace ?? false);
  const [dolGuldurNazgulSlain, setDolGuldurNazgulSlain] = useState<boolean>(
    initialSave?.dolGuldurNazgulSlain ?? false,
  );
  const [sarumanSpared, setSarumanSpared] = useState<boolean>(initialSave?.sarumanSpared ?? false);
  const [sarumanSparedDay, setSarumanSparedDay] = useState<number>(initialSave?.sarumanSparedDay ?? 0);
  const [hobbitonScoured, setHobbitonScoured] = useState<boolean>(
    initialSave?.hobbitonScoured ?? false,
  );
  const [ringDestroyed, setRingDestroyed] = useState(initialSave?.ringDestroyed ?? false);
  const [slainRoamingRecruits, setSlainRoamingRecruits] = useState<Set<string>>(
    () => new Set(initialSave?.slainRoamingRecruits ?? []),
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
    party,
    setParty,
    bearerId,
    setBearerId,
    ringWear,
    setRingWear,
    rogueBearerId,
    setRogueBearerId,
    reclaimedFrom,
    setReclaimedFrom,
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
    squads,
    setSquads,
    journeyDay,
    setJourneyDay,
    transport,
    setTransport,
    eagleSince,
    setEagleSince,
    hasCloaks,
    setHasCloaks,
    deadSummoned,
    setDeadSummoned,
    samCaughtUp,
    setSamCaughtUp,
    grimaFled,
    setGrimaFled,
    grimaSlain,
    setGrimaSlain,
    treebeardAtIsengard,
    setTreebeardAtIsengard,
    osgiliathCacheFound,
    setOsgiliathCacheFound,
    denethorMourned,
    setDenethorMourned,
    enemyGrowth,
    setEnemyGrowth,
    corsairPeace,
    setCorsairPeace,
    dolGuldurNazgulSlain,
    setDolGuldurNazgulSlain,
    sarumanSpared,
    setSarumanSpared,
    sarumanSparedDay,
    setSarumanSparedDay,
    hobbitonScoured,
    setHobbitonScoured,
    ringDestroyed,
    setRingDestroyed,
    slainRoamingRecruits,
    setSlainRoamingRecruits,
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
