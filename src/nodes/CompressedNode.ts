import type { Bolt } from "../bolt/Bolt";
import { NODE_BASE } from "../config/constants";
import { GridNode, type BoltOutcome, type NodeEnterContext, type NodeKind } from "./Node";

/**
 * Two scenarios (doc: "Nodes" + "Mechanics" -> "Compressed Lightning Chance"):
 *  1. Bolt is not yet compressed: rolls `chanceFraction` to convert it. On
 *     success, applies the bolt's baked-in `compressedMultiplierBonus`
 *     (from the hero's Knowledge stat) — e.g. 10 -> 16 at a 60% bonus.
 *  2. Bolt is already compressed: rather than a re-roll, multiplies the
 *     bolt's value by `1 + 5 * chanceFraction` (doc: "5x the percentage
 *     chance"), multiplicatively on top of whatever it already is.
 *
 * Unlike Power/Agility Nodes, multiple Compressed Nodes do NOT stack
 * additively — each one rolls independently as the bolt passes through.
 */
export class CompressedNode extends GridNode {
  readonly kind: NodeKind = "compressed";
  readonly consumesBolt = false;
  readonly chanceFraction: number;
  private readonly rollChance: () => number;

  constructor(
    chanceFraction: number = NODE_BASE.compressedNodeChancePerLevel,
    rollChance: () => number = Math.random,
  ) {
    super();
    this.chanceFraction = chanceFraction;
    this.rollChance = rollChance;
  }

  onBoltEnter(bolt: Bolt, _context: NodeEnterContext): BoltOutcome {
    if (bolt.compressed) {
      const factor = 1 + NODE_BASE.compressedNodeAlreadyCompressedFactor * this.chanceFraction;
      bolt.value = bolt.value.mul(factor);
      return { kind: "continue", bolt };
    }

    if (this.rollChance() < this.chanceFraction) {
      bolt.compressed = true;
      bolt.value = bolt.value.mul(1 + bolt.compressedMultiplierBonus);
    }
    return { kind: "continue", bolt };
  }
}
