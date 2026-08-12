/**
 * Reference data for Act 1 research (doc: "Research" table, items #1-15).
 * Act 2's additions (#16-18) belong in a separate `research.act2.data.ts`
 * when Act 2 work starts — kept out of here so this table stays Act 1 only.
 *
 * Time/cost are both `base * level^factor` (see `researchDurationSeconds`
 * and `researchCost` in formulas.ts) where `level` is the level being
 * bought next. `requirementText` is free text for now — gating logic
 * (e.g. "capped by Bolt Efficiency's level") gets implemented alongside the
 * research-queue system rather than guessed at here.
 */
export interface ResearchDefinition {
  id: number;
  name: string;
  maxLevel: number;
  timeBase: number;
  timeFactor: number;
  costBase: number;
  costFactor: number;
  requirementText: string;
  description: string;
  notes?: string;
}

export const RESEARCH_ACT1: readonly ResearchDefinition[] = [
  {
    id: 1,
    name: "Removal",
    maxLevel: 1,
    timeBase: 1,
    timeFactor: 1.05,
    costBase: 1_000,
    costFactor: 1.5,
    requirementText: "None",
    description: "Allows nodes to be removed from the grid",
  },
  {
    id: 2,
    name: "Movement",
    maxLevel: 1,
    timeBase: 4,
    timeFactor: 1.05,
    costBase: 10_000,
    costFactor: 1.5,
    requirementText: "Research #1 completed",
    description: "Allows ability to move nodes around",
  },
  {
    id: 3,
    name: "Research Speed",
    maxLevel: 10,
    timeBase: 3,
    timeFactor: 1.05,
    costBase: 100_000,
    costFactor: 1.5,
    requirementText: "None",
    description: "Increases research speed (see mechanics for more details)",
    notes: "Increases by 10% per level",
  },
  {
    id: 4,
    name: "Game Speed",
    maxLevel: 10,
    timeBase: 7,
    timeFactor: 1.05,
    costBase: 100_000,
    costFactor: 1.5,
    requirementText: "Level 10 Required",
    description: "Increases game speed",
    notes: "Each level increases game speed by 100%",
  },
  {
    id: 5,
    name: "Grid Size",
    maxLevel: 10,
    timeBase: 3,
    timeFactor: 1.05,
    costBase: 100_000,
    costFactor: 1.5,
    requirementText: "Level 15 required",
    description: "Increases grid size",
    notes: "Each level increases size of grid by 1",
  },
  {
    id: 6,
    name: "Additional Power node",
    maxLevel: 4,
    timeBase: 8,
    timeFactor: 1.05,
    costBase: 100_000,
    costFactor: 1.5,
    requirementText: "Must have Power Node unlocked",
    description: "This allows power nodes to be stacked",
  },
  {
    id: 7,
    name: "Additional Agility node",
    maxLevel: 4,
    timeBase: 8,
    timeFactor: 1.05,
    costBase: 100_000,
    costFactor: 1.5,
    requirementText: "Must have Agility Node unlocked",
    description: "This allows agility nodes to be stacked",
  },
  {
    id: 8,
    name: "Additional Compressed node",
    maxLevel: 4,
    timeBase: 8,
    timeFactor: 1.05,
    costBase: 100_000,
    costFactor: 1.5,
    requirementText: "Must have compressed node unlocked",
    description: "This allows more compressed nodes to be built.",
  },
  {
    id: 9,
    name: "T-junction efficiency",
    maxLevel: 10,
    timeBase: 4,
    timeFactor: 1.05,
    costBase: 100_000,
    costFactor: 1.5,
    requirementText: "Must have t-junction node unlocked",
    description:
      "This increases efficiency of the node by 5%, so t-junctions start at 50% efficiency, i.e. if a bolt is value 10 then 50% of that energy is wasted so the junction will fire 5 in left and right direction (see mechanics for more details)",
  },
  {
    id: 10,
    name: "3-way junction efficiency",
    maxLevel: 10,
    timeBase: 4,
    timeFactor: 1.05,
    costBase: 1_000_000,
    costFactor: 1.5,
    requirementText: "Must have 3-way junction unlocked",
    description:
      "This increases the efficiency of the 3 way junction node, it starts at 33.33% efficiency, this will increase it by 6.67% per level for a max of 66.67% (i.e it makes it 100% efficient at level 10)",
  },
  {
    id: 11,
    name: "Research Auto-Skill",
    maxLevel: 5,
    timeBase: 4,
    timeFactor: 1.05,
    costBase: 100_000,
    costFactor: 1.5,
    requirementText:
      "Must have an active spell unlocked and is locked behind how many spells you have, so if you only have 1 spell unlocked then the max this can go is level 1",
    description: "Allows spells to be set to use automatically",
    notes: "Each level allows 1 more spell to be automated for a total of 5.",
  },
  {
    id: 12,
    name: "Increase spell duration",
    maxLevel: 10,
    timeBase: 5,
    timeFactor: 1.05,
    costBase: 1_000_000,
    costFactor: 1.5,
    requirementText: "Must have all spells unlocked",
    description: "Increases spell duration",
    notes: "Increases spell duration by 3 seconds per level",
  },
  {
    id: 13,
    name: "Decrease spell cooldown",
    maxLevel: 10,
    timeBase: 5,
    timeFactor: 1.05,
    costBase: 1_000_000,
    costFactor: 1.5,
    requirementText: "Must have all spells unlocked",
    description: "Decreases spell cooldown",
    notes: "Decreases it by 5% per level for a max of 50%",
  },
  {
    id: 14,
    name: "Bolt Efficiency",
    maxLevel: 4,
    timeBase: 5,
    timeFactor: 1.05,
    costBase: 1_000_000,
    costFactor: 1.5,
    requirementText: "Must be level 40",
    description: "Decreases the cost of firing bolts",
    notes: "Decreases the cost of firing bolts by 1 stamina",
  },
  {
    id: 15,
    name: "Auto Produce Efficiency",
    maxLevel: 4,
    timeBase: 5,
    timeFactor: 1.05,
    costBase: 1_000_000,
    costFactor: 1.5,
    requirementText: "Capped by Bolt Efficiency's level (this can only reach the level Bolt Efficiency is at)",
    description: "Decreases the time between auto-produce firing",
    notes: "Decreases the auto-produce interval by 1 second/level, from every 5 seconds down to every 1 second at max level 4",
  },
];
