import { describe, expect, it } from "vitest";
import {
  compressedMultiplierBonus,
  electricityPerBolt,
  expRequiredForLevel,
  researchDurationSeconds,
  resetExpMultiplier,
  skillLevelCost,
  totalSkillCost,
} from "./formulas";
import { LEVELING, RESEARCH } from "./constants";

describe("expRequiredForLevel", () => {
  it("costs firstLevelExp to go from level 0 to 1", () => {
    expect(expRequiredForLevel(0).toNumber()).toBe(LEVELING.firstLevelExp);
  });

  it("raises the previous requirement to the curve exponent each level", () => {
    const level0 = expRequiredForLevel(0).toNumber();
    const level1 = expRequiredForLevel(1).toNumber();
    expect(level1).toBeCloseTo(Math.pow(level0, LEVELING.expCurveExponent), 5);
  });
});

describe("electricityPerBolt (Strength milestone, doc worked example)", () => {
  it("is base + strength below the level-50 milestone", () => {
    // doc: "At level 0 the electricity produced is 1" (Strength 0).
    expect(electricityPerBolt(0, 0)).toBe(1);
    expect(electricityPerBolt(20, 49)).toBe(21);
  });

  it("applies the x1.1 milestone and rounds up at level 50 (doc: 20 Strength -> 24)", () => {
    expect(electricityPerBolt(20, 50)).toBe(24); // ceil((1+20) * 1.1) = ceil(23.1) = 24
  });
});

describe("compressedMultiplierBonus (doc worked example: 1 Knowledge -> 60%)", () => {
  it("adds the base 50% bonus to 10%/point of Knowledge", () => {
    expect(compressedMultiplierBonus(1, 0)).toBeCloseTo(0.6, 10);
  });

  it("reaches 1000% bonus from Knowledge alone at 100 points, doc's example (not counting the base 50%)", () => {
    expect(compressedMultiplierBonus(100, 0) - 0.5).toBeCloseTo(10, 10);
  });
});

describe("resetExpMultiplier", () => {
  it("is x1 before any reset, x2 after one, and stacks per doc's repeatable-reset framing", () => {
    expect(resetExpMultiplier(0)).toBe(1);
    expect(resetExpMultiplier(1)).toBe(2);
    expect(resetExpMultiplier(2)).toBe(4);
  });
});

describe("researchDurationSeconds", () => {
  it("caps at 48 hours regardless of how large the formula output is", () => {
    const seconds = researchDurationSeconds(1000, 100_000, 1.5);
    expect(seconds).toBe(RESEARCH.maxDurationSeconds);
  });

  it("stays uncapped for small values", () => {
    expect(researchDurationSeconds(1, 3, 1.05)).toBeCloseTo(3, 5);
  });
});

describe("skill point costs (doc: max-10 skill costs 5*1 + 5*2 = 15)", () => {
  it("charges 1 point/level for the first half, 2 for the second half", () => {
    expect(skillLevelCost(1, 10)).toBe(1);
    expect(skillLevelCost(5, 10)).toBe(1);
    expect(skillLevelCost(6, 10)).toBe(2);
    expect(skillLevelCost(10, 10)).toBe(2);
    expect(totalSkillCost(10)).toBe(15);
  });

  it("always costs 1 point for a max-level-1 skill", () => {
    expect(skillLevelCost(1, 1)).toBe(1);
    expect(totalSkillCost(1)).toBe(1);
  });
});
