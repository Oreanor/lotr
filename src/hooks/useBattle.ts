import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from "react";
import type { TFunction } from "i18next";
import * as G from "@/game";
import type { BattleState, EncounterState, Ending, Monster, Squad } from "@/game";
import { useGameState } from "@/state/GameState";

// How long each Saruman-parley line lingers before the next speaker (or the choice).
const PARLEY_LINE_MS = 2300;
// Companions who can plead for Saruman's life at the Isengard parley.
const SARUMAN_ADVOCATES = ["gandalf", "gandalf_white", "treebeard"];

// The combat system's actions and screen state: turning an encounter into a
// paced auto-battle, fleeing, the Ring/guard/focus toggles, and the Saruman
// mercy parley. The heavy "battle → world" resolution (XP, casualties, endings)
// stays in the map component as an effect that reads `battle` from here; this
// hook owns the battle/parley state and the player-facing actions.
//
// Model state (party, HP, XP, the bearer…) is read straight from the store;
// only the map's runtime bits the battle touches — the pending encounter, a few
// UI setters, and the latest-value refs — are passed in as deps.
export type BattleDeps = {
  encounter: EncounterState | null;
  setEncounter: Dispatch<SetStateAction<EncounterState | null>>;
  setSquadEncounterQueue: Dispatch<SetStateAction<string[]>>;
  setEscapeFailed: Dispatch<SetStateAction<"encounter" | "battle" | null>>;
  hpRef: MutableRefObject<Record<string, number>>;
  foodRef: MutableRefObject<number>;
  autoPlayRef: MutableRefObject<boolean>;
  chronicleRef: MutableRefObject<(key: string, params?: Record<string, string | number>) => void>;
  tRef: MutableRefObject<TFunction>;
  battleAppliedRef: MutableRefObject<boolean>;
  pendingEndingRef: MutableRefObject<Ending | null>;
  partyRef: MutableRefObject<string[]>;
  squadsRef: MutableRefObject<Squad[]>;
  journeyDayRef: MutableRefObject<number>;
};

export function useBattle(deps: BattleDeps) {
  const {
    encounter,
    setEncounter,
    setSquadEncounterQueue,
    setEscapeFailed,
    hpRef,
    foodRef,
    autoPlayRef,
    chronicleRef,
    tRef,
    battleAppliedRef,
    pendingEndingRef,
    partyRef,
    squadsRef,
    journeyDayRef,
  } = deps;
  const {
    party,
    statBonusById,
    hpById,
    expById,
    bearerId,
    equippedItems,
    enemyGrowth,
    ringDestroyed,
    rogueBearerId,
    setParty,
    setBearerId,
    setReclaimedFrom,
    setHpById,
    setFood,
    setRingWear,
    setDeathCauseById,
    setSlainRoamingRecruits,
    setSarumanSpared,
    setSarumanSparedDay,
  } = useGameState();

  const [battle, setBattle] = useState<BattleState | null>(null);
  // Which step of the Saruman mercy parley is showing (index into its speakers;
  // once past them, the spare/fight choice). Reset whenever a parley begins.
  const [parleyStep, setParleyStep] = useState(0);

  // "Принять бой" → snapshot party + enemy into a paced auto-battle. Pass an
  // encounter to launch the fight straight off (e.g. a chosen boss), skipping
  // the "you met a foe" prompt; default to the current wild encounter.
  const startBattle = useCallback((enc: EncounterState | null = encounter) => {
    if (!enc) {
      return;
    }
    battleAppliedRef.current = false;
    setEncounter(null);
    let battleState = G.createBattleState({
      party,
      monster: enc.monster,
      pack: enc.pack,
      bearerId,
      statBonusById,
      hpById,
      expById,
      equippedItems,
      wraithsStand: enc.wraithsStand,
      sarumanParley: enc.sarumanParley,
      enemyBonus: enemyGrowth,
    });
    if (autoPlayRef.current) {
      battleState = G.resolveBattleInstantly(battleState);
    }
    setBattle(battleState);
  }, [encounter, party, statBonusById, hpById, bearerId, equippedItems, expById, enemyGrowth]);

  // Rate a wild encounter "strong" only if it would, on average, take down more
  // than half the company — a forecast from the real battle engine, not a coin
  // flip (see G.estimateEncounterDanger).
  const assessDanger = useCallback(
    (monster: Monster, pack: Monster[]) =>
      G.estimateEncounterDanger({
        party,
        monster,
        pack,
        bearerId,
        statBonusById,
        hpById,
        expById,
        equippedItems,
        enemyBonus: enemyGrowth,
      }),
    [party, bearerId, statBonusById, hpById, expById, equippedItems, enemyGrowth],
  );

  // Flee before the fight: succeed and the foe is left behind; fail and there's
  // no slipping away — the battle begins anyway.
  const fleeEncounter = useCallback(() => {
    if (!encounter) {
      return;
    }
    if (G.rollEscape(party, statBonusById, encounter.pack.map((mm) => mm.luck))) {
      setEncounter(null);
      // Slipping away means the whole scattered company keeps its head down — a
      // splinter squad's pending ambush doesn't seize control right after.
      setSquadEncounterQueue([]);
    } else {
      setEscapeFailed("encounter");
    }
  }, [encounter, party, statBonusById]);

  // Current escape chance (%) for each context, shown on the flee buttons so the
  // player can weigh the gamble. Craftier (luckier) foes drag it down.
  const encounterEscapePct = useMemo(
    () =>
      encounter
        ? Math.round(G.escapeChance(party, statBonusById, encounter.pack.map((mm) => mm.luck)) * 100)
        : 0,
    [encounter, party, statBonusById],
  );
  const battleEscapePct = useMemo(
    () =>
      battle
        ? Math.round(G.escapeChance(party, statBonusById, battle.enemies.map((e) => e.luck)) * 100)
        : 0,
    [battle, party, statBonusById],
  );

  const applyBattleCasualties = useCallback(
    (allies: { key: string; hp: number }[]) => {
      const dead = allies.filter((ally) => ally.hp <= 0).map((ally) => ally.key);
      if (dead.length === 0) {
        return;
      }
      // A game-over from battle: leave the lost battle on screen (its "Поражение"
      // + "Продолжить" footer) so the player sees the whole party fall, then show
      // the ending only once they dismiss it (see the pending-ending effect).
      const endBattleAfterPause = (next: Ending) => {
        pendingEndingRef.current = next;
      };
      const survivors = party.filter((id) => !dead.includes(id));
      const livingBearerCandidates = survivors.filter((id) => !G.NON_BEARERS.has(id));
      const slainRoaming = G.slainRoamingRecruitIds(dead);
      if (slainRoaming.length > 0) {
        setSlainRoamingRecruits((prev) => {
          const next = new Set(prev);
          for (const id of slainRoaming) {
            next.add(id);
          }
          return next;
        });
      }
      setDeathCauseById((prev) => {
        const next = { ...prev };
        for (const id of dead) {
          next[id] = "battle";
        }
        return next;
      });
      setParty((prev) => prev.filter((id) => !dead.includes(id)));
      if (!ringDestroyed && dead.includes(bearerId)) {
        // The Ring can pass to an able companion still standing — here in the
        // active party, or, if this whole group fell, in a splinter squad still
        // abroad. Only when no one anywhere can take it up is the quest over.
        // (In freeplay the Ring is gone — a fallen ex-bearer is just a death.)
        const squadHasBearer = squadsRef.current.some((s) =>
          s.members.some((id) => !G.NON_BEARERS.has(id)),
        );
        if (livingBearerCandidates.length > 0) {
          setBearerId("");
          setReclaimedFrom(bearerId);
        } else if (squadHasBearer) {
          // No able heir in the fighting group, but a splinter squad still has
          // one — hand them the Ring instead of ending. A surviving squad is
          // focused (by the empty-party effect if this group is wiped, or the
          // loose-Ring effect if non-bearers linger here); the chooser then
          // offers the Ring among that squad.
          setBearerId("");
          setReclaimedFrom(bearerId);
          setBattle(null);
        } else {
          // No one anywhere can truly carry the Ring. If non-bearers still live,
          // one of them takes it to their own doom; otherwise all simply fell.
          const living = [...survivors, ...squadsRef.current.flatMap((s) => s.members)];
          const next: Ending = living.length > 0 ? G.nonBearerEnding(living) : "battle";
          endBattleAfterPause(next);
        }
      } else if (survivors.length === 0) {
        // The whole group fell, but the bearer wasn't among them — he'd already
        // fled with the Ring (or there's no bearer). That's "all for nothing",
        // not "the bearer fell in battle".
        endBattleAfterPause(rogueBearerId || !bearerId ? "nothing" : "battle");
      }
    },
    [bearerId, party, rogueBearerId, ringDestroyed],
  );

  // Flee: a single luck-weighted attempt per battle. Succeed and you leave
  // with the wounds taken so far (no XP); fail and the chance is spent — the
  // button goes dead and the fight goes on.
  const fleeBattle = useCallback(() => {
    if (!battle || battle.fleeUsed) {
      return;
    }
    if (!G.rollEscape(party, statBonusById, battle.enemies.map((e) => e.luck))) {
      setBattle((b) => (b ? { ...b, fleeUsed: true } : b));
      setEscapeFailed("battle");
      return;
    }
    const nextHp = { ...hpRef.current };
    for (const ally of battle.allies) {
      if (ally.hp >= ally.maxHp) {
        delete nextHp[ally.key];
      } else {
        nextHp[ally.key] = ally.hp;
      }
    }
    hpRef.current = nextHp;
    setHpById(nextHp);
    applyBattleCasualties(battle.allies);
    // Fleeing means dropping the packs: all but a single day of food is lost.
    const nextFood = Math.min(foodRef.current, 1);
    foodRef.current = nextFood;
    setFood(nextFood);
    setBattle(null);
    // Breaking off the fight: don't yank control into a splinter squad's pending
    // ambush right after — the company lies low together.
    setSquadEncounterQueue([]);
  }, [battle, party, statBonusById, applyBattleCasualties]);

  // Put on the Ring: the bearer turns invisible/untargetable for this fight,
  // at the cost of one extra day of Ring corruption.
  const putOnRing = useCallback(() => {
    setRingWear((w) => w + 1);
    setBattle((b) => (b ? { ...b, ringOn: true } : b));
  }, []);

  const takeOffRing = useCallback(() => {
    setBattle((b) => (b ? { ...b, ringOn: false } : b));
  }, []);

  // Frame a hero: the party shields him (every 2nd blow aimed at him is taken by
  // another). Frame a foe: the party gangs up on it, overriding wit-based aim.
  // Clicking the framed portrait again lifts the order.
  const selectGuardAlly = useCallback((key: string) => {
    setBattle((b) => (b ? { ...b, guardedAllyKey: b.guardedAllyKey === key ? null : key } : b));
  }, []);

  const selectFocusEnemy = useCallback((key: string) => {
    setBattle((b) => (b ? { ...b, focusEnemyKey: b.focusEnemyKey === key ? null : key } : b));
  }, []);

  // Saruman's mercy parley: who speaks, in order. The advocate (Gandalf, else
  // Treebeard) pleads first; Gimli and Éomer, if present, object in turn. Then
  // the spare/fight choice. Absent speakers are skipped — no empty modals.
  const parleySpeakers = useMemo(() => {
    if (!battle?.pendingParley) {
      return [];
    }
    // Both advocates plead if both are along; then the objectors, if present.
    const list: string[] = [];
    if (party.includes("gandalf")) {
      list.push("gandalf");
    }
    if (party.includes("treebeard")) {
      list.push("treebeard");
    }
    if (party.includes("gimli")) {
      list.push("gimli");
    }
    if (party.includes("eomer")) {
      list.push("eomer");
    }
    return list;
  }, [battle?.pendingParley, party]);
  useEffect(() => {
    if (battle?.pendingParley) {
      setParleyStep(0);
    }
  }, [battle?.pendingParley]);
  // Only speakers still standing have their say — anyone downed in the fight is
  // silent. Their pleas/objections play one at a time as battle bubbles.
  const livingParleySpeakers = useMemo(() => {
    if (!battle?.pendingParley) {
      return [];
    }
    const downed = new Set(battle.allies.filter((a) => a.hp <= 0).map((a) => a.key));
    return parleySpeakers.filter((id) => !downed.has(id));
  }, [battle?.pendingParley, battle?.allies, parleySpeakers]);
  // Auto-advance through the parley lines; when past the last, the choice shows.
  useEffect(() => {
    if (!battle?.pendingParley || parleyStep >= livingParleySpeakers.length) {
      return undefined;
    }
    const id = window.setTimeout(() => setParleyStep((s) => s + 1), PARLEY_LINE_MS);
    return () => window.clearTimeout(id);
  }, [battle?.pendingParley, parleyStep, livingParleySpeakers.length]);

  // Spare Saruman: he renounces and the fight ends — wounds stay, no kill/loot,
  // and Isengard is cleared (boss recorded as dealt with).
  const spareSaruman = useCallback(() => {
    if (!battle) {
      return;
    }
    const nextHp = { ...hpRef.current };
    for (const ally of battle.allies) {
      if (ally.hp >= ally.maxHp) {
        delete nextHp[ally.key];
      } else {
        nextHp[ally.key] = ally.hp;
      }
    }
    hpRef.current = nextHp;
    setHpById(nextHp);
    applyBattleCasualties(battle.allies);
    // He's let go, not slain: alive and on the loose (drives the NW roam and the
    // Scouring two months hence). Isengard is still cleared (he's left it).
    setSarumanSpared(true);
    setSarumanSparedDay(journeyDayRef.current);
    const advocate = SARUMAN_ADVOCATES.find((who) => partyRef.current.includes(who));
    chronicleRef.current("sarumanSpared", {
      advocate: advocate ? tRef.current(`char.${advocate}`) : "",
    });
    setBattle(null);
    setParleyStep(0);
  }, [battle, applyBattleCasualties]);

  // Fight on: drop the parley hold and half-floor so Saruman can be slain.
  const fightSaruman = useCallback(() => {
    setBattle((b) => (b ? { ...b, pendingParley: false, parleyDeclined: true } : b));
    const advocate = SARUMAN_ADVOCATES.find((who) => partyRef.current.includes(who));
    chronicleRef.current("sarumanFightOn", {
      advocate: advocate ? tRef.current(`char.${advocate}`) : "",
    });
    setParleyStep(0);
  }, []);

  // A Saruman who leaves alive — spared at Isengard, or fled after a betrayal —
  // makes for the Shire: he roams the NW and scours Hobbiton two months on.
  const sendSarumanScouring = useCallback((id: string) => {
    if (id === "saruman") {
      setSarumanSpared(true);
      setSarumanSparedDay(journeyDayRef.current);
    }
  }, []);

  return {
    battle,
    setBattle,
    parleyStep,
    startBattle,
    assessDanger,
    fleeEncounter,
    encounterEscapePct,
    battleEscapePct,
    applyBattleCasualties,
    fleeBattle,
    putOnRing,
    takeOffRing,
    selectGuardAlly,
    selectFocusEnemy,
    livingParleySpeakers,
    spareSaruman,
    fightSaruman,
    sendSarumanScouring,
  };
}
