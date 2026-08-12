/**
 * All bare numeric constants for Act 1 live here, and only here.
 *
 * Design doc rule (ALPHA_1.0_PLAN.md, "Design Philosophy"):
 *   "As much as possible things should not be hardcoded without having some
 *   way to reference them. There should never be a case where you want to
 *   update a calculation variable and you have to update it in multiple
 *   places."
 *
 * If you're tempted to write a raw number in game logic, it belongs here
 * instead, with a name and a comment pointing back to the doc section that
 * specifies it. `formulas.ts` turns these into derived values; it should
 * never contain a bare magic number itself.
 */

/** The grid the hero stands on and bolts travel across. */
export const GRID = {
  /** Starting grid is 5x5 with the hero in the center cell. */
  initialSize: 5,
} as const;

/** Stamina gates both manual clicks and auto-produce. */
export const STAMINA = {
  /** Stamina at 0 Vitality. */
  base: 100,
  /** Stamina gained per point of Vitality. */
  perVitality: 10,
  /** Stamina regen (per second) at 0 Spirit. */
  baseRegenPerSecond: 1,
  /** Fractional regen bonus per point of Spirit (0.05 = +5%). */
  regenBonusPerSpirit: 0.05,
  /** Stamina spent per bolt fired (manual or auto). Research can reduce this. */
  costPerBolt: 5,
  /** Floor `costPerBolt` can be researched down to ("Bolt Efficiency", research #14). */
  minCostPerBolt: 1,
} as const;

/** Bolt travel and base output. */
export const BOLT = {
  /** Tiles moved per second at 0 Agility. */
  baseSpeedTilesPerSecond: 1,
  /** Fractional speed bonus per point of Agility (0.01 = +1%). */
  speedBonusPerAgility: 0.01,
  /** Electricity value of a bolt at 0 Strength. */
  baseElectricity: 1,
  /** Electricity added per point of Strength. */
  electricityPerStrength: 1,
} as const;

/** Manual click production is just "fire a bolt now" — no separate constants
 * beyond BOLT/STAMINA above. Auto-produce fires bolts on a timer. */
export const AUTO_PRODUCE = {
  /** Seconds between auto-produce ticks at 0 upgrades. */
  baseIntervalSeconds: 5,
  /** Floor `baseIntervalSeconds` can be researched down to ("Auto Produce Efficiency", research #15). */
  minIntervalSeconds: 1,
  /** Bolts fired per auto-produce tick before level milestones. */
  baseBoltsPerTick: 1,
} as const;

/** Compressed ("crit") electricity — two independent systems that combine:
 * hero stats (Intelligence/Knowledge) and Compressed Nodes on the grid. */
export const COMPRESSED = {
  /** Fractional crit chance per point of Intelligence (0.005 = +0.5%). */
  chanceBonusPerIntelligence: 0.005,
  /** Compressed multiplier bonus at 0 Knowledge (0.5 = +50% base). */
  baseMultiplierBonus: 0.5,
  /** Fractional multiplier bonus added per point of Knowledge (0.10 = +10%, stacks additively). */
  multiplierBonusPerKnowledge: 0.1,
  /**
   * Intelligence points needed to reach 100% chance (chance is capped there).
   * Points beyond this convert to bonus compressed *amount* instead of chance.
   */
  intelligenceForCapChance: 1 / 0.005, // 200
  /** Extra multiplier bonus per point of Intelligence spent past the 100%-chance cap (0.05 = +5%, multiplicative). */
  overflowMultiplierPerIntelligence: 0.05,
} as const;

/** Character leveling. */
export const LEVELING = {
  startLevel: 0,
  initialCap: 100,
  /** EXP required to go from level 0 to level 1. */
  firstLevelExp: 1000,
  /** Each subsequent level's EXP requirement is the previous requirement raised to this power. */
  expCurveExponent: 1.005,
  attributePointsPerLevel: 5,
  skillPointsPerLevel: 1,
} as const;

export type AttributeName =
  | "strength"
  | "agility"
  | "intelligence"
  | "knowledge"
  | "vitality"
  | "spirit";

/** Level milestones that multiply an attribute's total bonus by x1.1 once reached. */
export const ATTRIBUTE_MILESTONES: ReadonlyArray<{
  level: number;
  attribute: AttributeName;
  multiplier: number;
}> = [
  { level: 50, attribute: "strength", multiplier: 1.1 },
  { level: 60, attribute: "agility", multiplier: 1.1 },
  { level: 70, attribute: "intelligence", multiplier: 1.1 },
  { level: 80, attribute: "knowledge", multiplier: 1.1 },
  { level: 90, attribute: "vitality", multiplier: 1.1 },
  { level: 100, attribute: "spirit", multiplier: 1.1 },
];

/** Level milestones that raise bolts-per-auto-produce-tick. */
export const AUTO_PRODUCE_MILESTONES: ReadonlyArray<{
  level: number;
  boltsPerTick: number;
}> = [
  { level: 10, boltsPerTick: 2 },
  { level: 20, boltsPerTick: 3 },
  { level: 30, boltsPerTick: 4 },
  { level: 40, boltsPerTick: 5 },
];

/** Prestige / Reset (Arc 2 entry point, still Act 1 scope per doc). */
export const RESET = {
  /**
   * "Character gets a flat x2 exp multiplier each reset."
   * ASSUMPTION (flag for confirmation): modeled as multiplicative stacking,
   * i.e. total multiplier = 2 ^ resetCount. A single flat x2 that never
   * grows again would make resets after the first pointless, which
   * contradicts the doc's framing of Reset as a repeatable core loop.
   */
  expMultiplierPerReset: 2,
} as const;

/** Research: shared formula shape is `b * level^f`, see formulas.ts. */
export const RESEARCH = {
  /** Hard cap on research duration regardless of formula output. */
  maxDurationSeconds: 48 * 60 * 60,
} as const;

/** Skill tree point costs: first half of a skill's levels cost 1 point each,
 * the second half cost 2 points each (a max-level-1 skill always costs 1). */
export const SKILL_TREE = {
  costPerLevelFirstHalf: 1,
  costPerLevelSecondHalf: 2,
} as const;

/** Base (unresearched) node effect values. */
export const NODE_BASE = {
  /** T-Junction starts at 50% efficiency (bolt value split left/right at this rate each). */
  tJunctionEfficiency: 0.5,
  /** 3-Way Junction starts at 33.33% efficiency per output direction. */
  threeWayJunctionEfficiency: 1 / 3,
  /** Compressed Node: chance to convert a non-compressed bolt, per node instance. */
  compressedNodeChancePerLevel: 0.1,
  /** Compressed Node: multiplier bonus applied (multiplicatively) when hitting an already-compressed bolt = 5x its chance stat. */
  compressedNodeAlreadyCompressedFactor: 5,
  /** Power Node bonus per node instance (additive stacking across instances). */
  powerNodeBonusPerInstance: 0.1,
  /** Agility Node bonus per node instance (additive stacking across instances). */
  agilityNodeBonusPerInstance: 0.1,
  /** Max simultaneous Power Nodes before research raises the cap. */
  maxPowerNodes: 5,
} as const;
