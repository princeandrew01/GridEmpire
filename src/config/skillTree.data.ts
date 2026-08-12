/**
 * Reference data for the Act 1 skill tree (doc: "Skill tree" table).
 *
 * IDs match the doc exactly, including the out-of-sequence #22 (3-way
 * junction was appended after the fact) — treat `id` as a stable key, not
 * an array index. Per-level scaling ("1st level is X%, at max level Y%")
 * is kept as free text for now rather than guessed into a formula; the
 * skill-tree system chunk should derive+verify each curve against this
 * text before wiring it up (most look linear, a couple don't cleanly
 * divide, e.g. Powerhouse 20%->200% over 10 levels).
 *
 * Point cost per level is NOT stored here — it's derived purely from
 * `maxLevel` via `skillLevelCost`/`totalSkillCost` in formulas.ts, per the
 * doc's "first half costs 1, second half costs 2" rule.
 */
export interface SkillNodeDefinition {
  id: number;
  name: string;
  parentIds: readonly number[];
  maxLevel: number;
  description: string;
  scalingNotes?: string;
}

export const SKILL_TREE_ACT1: readonly SkillNodeDefinition[] = [
  {
    id: 1,
    name: "Centre Node",
    parentIds: [],
    maxLevel: 1,
    description: "Unlocks Research tab",
    scalingNotes: "Just unlocks research tab",
  },
  {
    id: 2,
    name: "Potential Power",
    parentIds: [1],
    maxLevel: 10,
    description: "Increases output of electricity for 30 seconds",
    scalingNotes: "1st level +100%, level 10 +1000%, cooldown 5 mins",
  },
  {
    id: 3,
    name: "Maximum Reflexes",
    parentIds: [2],
    maxLevel: 10,
    description: "Increase speed at which the bolt propagates to other nodes for 30 seconds",
    scalingNotes: "1st level +10% speed, level 10 +100%, cooldown 5 mins",
  },
  {
    id: 4,
    name: "Emperor's Blessing",
    parentIds: [1],
    maxLevel: 10,
    description: "Increases amount of EXP earned for 30 seconds",
    scalingNotes: "1st level +100% EXP, level 10 +1000%, cooldown 5 mins",
  },
  {
    id: 5,
    name: "Powerhouse",
    parentIds: [4],
    maxLevel: 10,
    description: "Boosts all stats for 30 seconds",
    scalingNotes: "1st level +20%, level 10 +200%, cooldown 10 mins",
  },
  {
    id: 6,
    name: "Innate Control",
    parentIds: [1],
    maxLevel: 10,
    description: "Increases chance of compressed lightning for 30 seconds",
    scalingNotes: "1st level +2.5%, level 10 +25%, cooldown 5 mins",
  },
  {
    id: 7,
    name: "Innate Power",
    parentIds: [1],
    maxLevel: 10,
    description: "Increases multiplier of compressed lightning for 30 seconds",
    scalingNotes: "1st level +25%, level 10 +250%, cooldown 5 mins",
  },
  {
    id: 8,
    name: "Time Control",
    parentIds: [3, 5, 7],
    maxLevel: 10,
    description: "Increases speed of game for 30 seconds",
    scalingNotes:
      "1st level +50%, level 10 +500%. All 3 parent nodes need at least level 1 to unlock this. Cooldown 10 mins",
  },
  {
    id: 9,
    name: "Power Node",
    parentIds: [1],
    maxLevel: 10,
    description: "Unlocks/upgrades the Power Node grid piece: increases lightning amount that passes through it",
    scalingNotes: "1st level +5%, level 10 +50%",
  },
  {
    id: 10,
    name: "Agility Node",
    parentIds: [9],
    maxLevel: 10,
    description: "Unlocks/upgrades the Agility Node grid piece: increases lightning speed that passes through it",
    scalingNotes: "1st level +1%, level 10 +10%",
  },
  {
    id: 11,
    name: "Compressed Node",
    parentIds: [10],
    maxLevel: 10,
    description:
      "Unlocks/upgrades the Compressed Node grid piece: chance to convert a lightning bolt to compressed when passing through",
    scalingNotes: "1st level 5% chance, level 10 50% chance",
  },
  {
    id: 12,
    name: "Right Angle Junction",
    parentIds: [1],
    maxLevel: 1,
    description: "Unlocks ability to build right-angle junctions that turn electricity either right or left",
  },
  {
    id: 13,
    name: "T-Junction",
    parentIds: [1],
    maxLevel: 1,
    description: "Unlocks ability to build split junctions that send electricity left and right",
  },
  {
    id: 22,
    name: "3-Way Junction",
    parentIds: [1],
    maxLevel: 1,
    description:
      "Unlocks ability to build a 3-way split junction that splits a bolt left, right, and the direction it was travelling",
  },
  {
    id: 14,
    name: "Increase Strength",
    parentIds: [11],
    maxLevel: 10,
    description: "Increases Strength stat",
    scalingNotes: "1st level +10%, level 10 +100%",
  },
  {
    id: 15,
    name: "Increase Agility",
    parentIds: [11],
    maxLevel: 10,
    description: "Increases Agility stat",
    scalingNotes: "1st level +10%, level 10 +100%",
  },
  {
    id: 16,
    name: "Increase Intelligence",
    parentIds: [11],
    maxLevel: 10,
    description: "Increases Intelligence stat",
    scalingNotes: "1st level +10%, level 10 +100%",
  },
  {
    id: 17,
    name: "Increase Knowledge",
    parentIds: [11],
    maxLevel: 10,
    description: "Increases Knowledge stat",
    scalingNotes: "1st level +10%, level 10 +100%",
  },
  {
    id: 18,
    name: "Increase Vitality",
    parentIds: [11],
    maxLevel: 10,
    description: "Increases Vitality stat",
    scalingNotes: "1st level +10%, level 10 +100%",
  },
  {
    id: 19,
    name: "Increase Spirit",
    parentIds: [11],
    maxLevel: 10,
    description: "Increases Spirit stat",
    scalingNotes: "1st level +10%, level 10 +100%",
  },
  {
    id: 20,
    name: "Unlock Research Slot",
    parentIds: [1],
    maxLevel: 3,
    description: "Unlocks additional research slots",
    scalingNotes: "Default is 1 slot; this skill unlocks 3 more (1 per level)",
  },
  {
    id: 21,
    name: "Unlock Research Speed Node",
    parentIds: [20],
    maxLevel: 1,
    description: "Unlocks the Research Speed Node grid piece, which converts electricity to research speed",
    scalingNotes: "Uses a log10(electricity_input) formula to determine the % of research speed applied",
  },
];
