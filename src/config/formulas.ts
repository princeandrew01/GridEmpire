/**
 * Pure derivation functions. Every formula here reads its magic numbers from
 * `constants.ts` — nothing in this file should be a bare literal that also
 * needs to exist somewhere else.
 *
 * Formulas are cross-referenced to `_working/ALPHA_1.0_PLAN.md` by section.
 */
import { bignum, type BigNumber } from "../core/BigNumber";
import {
  ATTRIBUTE_MILESTONES,
  AUTO_PRODUCE,
  AUTO_PRODUCE_MILESTONES,
  type AttributeName,
  BOLT,
  COMPRESSED,
  LEVELING,
  RESEARCH,
  RESET,
  SKILL_TREE,
  STAMINA,
} from "./constants";

// ---------------------------------------------------------------------------
// Leveling / EXP  (doc: "Leveling / EXP / Attributes")
// ---------------------------------------------------------------------------

/**
 * EXP required to advance FROM `level` TO `level + 1`.
 * Level 0 -> 1 costs `firstLevelExp`; each level after that raises the
 * previous requirement to the `expCurveExponent` power.
 */
export function expRequiredForLevel(level: number): BigNumber {
  if (level < 0) throw new RangeError(`level must be >= 0, got ${level}`);
  let requirement = bignum(LEVELING.firstLevelExp);
  for (let i = 0; i < level; i++) {
    requirement = requirement.pow(LEVELING.expCurveExponent);
  }
  return requirement;
}

/** Whether an attribute's milestone bonus (x1.1) is active at `level`. */
export function isAttributeMilestoneUnlocked(
  attribute: AttributeName,
  level: number,
): boolean {
  const milestone = ATTRIBUTE_MILESTONES.find((m) => m.attribute === attribute);
  return milestone !== undefined && level >= milestone.level;
}

function attributeMilestoneMultiplier(attribute: AttributeName, level: number): number {
  return isAttributeMilestoneUnlocked(attribute, level) ? 1.1 : 1;
}

/** Bolts fired per auto-produce tick, given the character's current level. */
export function autoProduceBoltsPerTick(level: number): number {
  let bolts: number = AUTO_PRODUCE.baseBoltsPerTick;
  for (const milestone of AUTO_PRODUCE_MILESTONES) {
    if (level >= milestone.level) bolts = milestone.boltsPerTick;
  }
  return bolts;
}

// ---------------------------------------------------------------------------
// Attributes -> derived stats  (doc: "Attributes", "level milestones")
// ---------------------------------------------------------------------------

/**
 * Electricity value of a freshly-fired bolt, before any grid nodes act on it.
 * Rounds up once the level-50 Strength milestone is active (doc's worked example).
 */
export function electricityPerBolt(strength: number, level: number): number {
  const raw = BOLT.baseElectricity + strength * BOLT.electricityPerStrength;
  const withMilestone = raw * attributeMilestoneMultiplier("strength", level);
  return Math.ceil(withMilestone);
}

/** Bolt travel speed in tiles/second. */
export function boltSpeedTilesPerSecond(agility: number, level: number): number {
  const raw = BOLT.baseSpeedTilesPerSecond * (1 + agility * BOLT.speedBonusPerAgility);
  return raw * attributeMilestoneMultiplier("agility", level);
}

/**
 * Compressed-electricity chance as a fraction (0..1), and any leftover
 * Intelligence spent past the 100%-chance cap converted to bonus multiplier
 * (doc: "Each point over 100% crit chance will provide 5% more compressed
 * electricity, this will multiply with what is available from knowledge").
 */
export function compressedChance(
  intelligence: number,
  level: number,
): { chance: number; overflowMultiplierBonus: number } {
  const milestoneMult = attributeMilestoneMultiplier("intelligence", level);
  const effectiveIntelligence = intelligence * milestoneMult;
  const rawChance = effectiveIntelligence * COMPRESSED.chanceBonusPerIntelligence;
  if (rawChance <= 1) {
    return { chance: rawChance, overflowMultiplierBonus: 0 };
  }
  const overflowIntelligence = effectiveIntelligence - COMPRESSED.intelligenceForCapChance;
  return {
    chance: 1,
    overflowMultiplierBonus: overflowIntelligence * COMPRESSED.overflowMultiplierPerIntelligence,
  };
}

/**
 * Compressed-electricity multiplier bonus as a fraction (e.g. 0.6 = +60%,
 * so a hit bolt becomes `value * (1 + bonus)`). Includes the base 50% bonus.
 */
export function compressedMultiplierBonus(knowledge: number, level: number): number {
  const milestoneMult = attributeMilestoneMultiplier("knowledge", level);
  return (
    COMPRESSED.baseMultiplierBonus + knowledge * milestoneMult * COMPRESSED.multiplierBonusPerKnowledge
  );
}

/** Max stamina from Vitality. */
export function maxStamina(vitality: number, level: number): number {
  const raw = STAMINA.base + vitality * STAMINA.perVitality;
  return raw * attributeMilestoneMultiplier("vitality", level);
}

/** Stamina regenerated per second from Spirit. */
export function staminaRegenPerSecond(spirit: number, level: number): number {
  const raw = STAMINA.baseRegenPerSecond * (1 + spirit * STAMINA.regenBonusPerSpirit);
  return raw * attributeMilestoneMultiplier("spirit", level);
}

// ---------------------------------------------------------------------------
// Prestige / Reset  (doc: "Reset / Prestige")
// ---------------------------------------------------------------------------

/** Total EXP multiplier from having reset `resetCount` times. See RESET constant for the stacking assumption. */
export function resetExpMultiplier(resetCount: number): number {
  return RESET.expMultiplierPerReset ** resetCount;
}

// ---------------------------------------------------------------------------
// Research  (doc: "Research")
// ---------------------------------------------------------------------------

/** Shared `b * level^f` shape used for both research time and cost. */
function scalingValue(level: number, base: number, factor: number): number {
  return base * Math.pow(level, factor);
}

/** Seconds to research `level` (the level being purchased), capped at 48h. */
export function researchDurationSeconds(level: number, timeBase: number, timeFactor: number): number {
  return Math.min(scalingValue(level, timeBase, timeFactor), RESEARCH.maxDurationSeconds);
}

/** Electricity cost to research `level` (the level being purchased). */
export function researchCost(level: number, costBase: number, costFactor: number): BigNumber {
  return bignum(scalingValue(level, costBase, costFactor));
}

/**
 * Applies research-speed bonuses to a remaining research duration.
 * Each bonus source is multiplicative: `remaining * product(1 / (1 + bonus_i))`.
 * (doc worked example: 20% + 10% on an hour remaining -> 1hr/1.1/1.2.)
 */
export function applyResearchSpeedBonuses(remainingSeconds: number, bonusesAsFractions: number[]): number {
  const factor = bonusesAsFractions.reduce((acc, bonus) => acc * (1 / (1 + bonus)), 1);
  return Math.ceil(remainingSeconds * factor);
}

// ---------------------------------------------------------------------------
// Skill tree  (doc: "Skill tree")
// ---------------------------------------------------------------------------

/** Skill point cost to buy `levelBeingPurchased` (1-indexed) of a skill with `maxLevel` levels. */
export function skillLevelCost(levelBeingPurchased: number, maxLevel: number): number {
  if (maxLevel <= 1) return SKILL_TREE.costPerLevelFirstHalf;
  const firstHalfLevels = Math.ceil(maxLevel / 2);
  return levelBeingPurchased <= firstHalfLevels
    ? SKILL_TREE.costPerLevelFirstHalf
    : SKILL_TREE.costPerLevelSecondHalf;
}

/** Total skill points to take a skill from level 0 to `maxLevel`. */
export function totalSkillCost(maxLevel: number): number {
  let total = 0;
  for (let lvl = 1; lvl <= maxLevel; lvl++) total += skillLevelCost(lvl, maxLevel);
  return total;
}

// ---------------------------------------------------------------------------
// Nodes  (doc: "Nodes")
// ---------------------------------------------------------------------------

/** Additive bonus from `count` stacked Power (or Agility) Nodes at `bonusPerInstance` each. */
export function stackedNodeBonus(count: number, bonusPerInstance: number): number {
  return count * bonusPerInstance;
}

/**
 * Empire Node EXP output: log10(electricity), per doc.
 * `Decimal.log10` is defined for any positive value; guard non-positive input.
 */
export function empireNodeExpPerSecond(electricity: BigNumber): number {
  return electricity.lte(0) ? 0 : Math.max(0, electricity.log10());
}

/** Research Speed Node bonus, as a fraction (capped at 1.0 = 100%): floor(log10(electricity)) / 100. */
export function researchSpeedNodeBonus(electricity: BigNumber): number {
  if (electricity.lte(0)) return 0;
  const percent = Math.floor(electricity.log10());
  return Math.min(1, Math.max(0, percent) / 100);
}
