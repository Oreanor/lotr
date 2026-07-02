import { useCallback, useState } from "react";
import * as G from "@/game";
import type { StatBonus } from "@/game";
import { useGameState } from "@/state/GameState";

// The opening hero-creation flow: distribute the Ring-bearer's starting points,
// then step into the game. Owns the draft bonus + the "created" gate; commits the
// spread onto the bearer through the game-state store. `commitCreation` is shared
// by the manual confirm and the auto-play quick start (which rolls and enters).
export function useHeroCreation() {
  const { initialSave, setStatBonusById } = useGameState();
  // Resuming a save skips creation entirely.
  const [created, setCreated] = useState(initialSave !== null);
  const [creationBonus, setCreationBonus] = useState<StatBonus>(G.ZERO_BONUS);

  const creationHero = G.CHARACTERS.find((character) => character.id === G.RING_BEARER_ID)!;
  const creationSpent =
    creationBonus.strength + creationBonus.defense + creationBonus.intelligence + creationBonus.luck;

  // Nudge one of the bearer's stats, clamped to [0, points left].
  const adjustCreation = useCallback((stat: keyof StatBonus, delta: number) => {
    setCreationBonus((prev) => {
      const spent = prev.strength + prev.defense + prev.intelligence + prev.luck;
      const nextValue = prev[stat] + delta;
      if (nextValue < 0 || (delta > 0 && spent >= G.CREATION_POINTS)) {
        return prev;
      }
      return { ...prev, [stat]: nextValue };
    });
  }, []);

  // Scatter all creation points randomly across the four stats.
  const randomizeCreation = useCallback(() => {
    setCreationBonus(G.rollStatBonus(G.CREATION_POINTS));
  }, []);

  // Write a finished spread onto the bearer and enter the game.
  const commitCreation = useCallback(
    (bonus: StatBonus) => {
      setStatBonusById((prev) => ({ ...prev, [G.RING_BEARER_ID]: bonus }));
      setCreated(true);
    },
    [setStatBonusById],
  );

  const confirmCreation = useCallback(() => {
    commitCreation(creationBonus);
  }, [commitCreation, creationBonus]);

  return {
    created,
    setCreated,
    creationBonus,
    setCreationBonus,
    creationHero,
    creationSpent,
    adjustCreation,
    randomizeCreation,
    confirmCreation,
    commitCreation,
  };
}
