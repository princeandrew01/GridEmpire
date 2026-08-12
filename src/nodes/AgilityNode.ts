import type { Bolt } from "../bolt/Bolt";
import { NODE_BASE } from "../config/constants";
import { GridNode, type BoltOutcome, type NodeEnterContext, type NodeKind } from "./Node";

/**
 * Increases bolt travel speed. Multiple Agility Nodes stack additively,
 * same as Power Node (doc: "Similar to power nodes but instead of power it
 * will increase the speed of the bolt and they do stack additively").
 */
export class AgilityNode extends GridNode {
  readonly kind: NodeKind = "agility";
  readonly consumesBolt = false;
  readonly bonusFraction: number;

  constructor(bonusFraction: number = NODE_BASE.agilityNodeBonusPerInstance) {
    super();
    this.bonusFraction = bonusFraction;
  }

  onBoltEnter(bolt: Bolt, _context: NodeEnterContext): BoltOutcome {
    bolt.speedTilesPerSecond *= 1 + this.bonusFraction;
    return { kind: "continue", bolt };
  }
}
