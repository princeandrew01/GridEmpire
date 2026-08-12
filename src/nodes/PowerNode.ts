import type { Bolt } from "../bolt/Bolt";
import { NODE_BASE } from "../config/constants";
import { GridNode, type BoltOutcome, type NodeEnterContext, type NodeKind } from "./Node";

/**
 * Increases bolt value. Multiple Power Nodes stack additively
 * (doc: "5 Power Nodes at 10% each" -> +50% total, not compounded).
 */
export class PowerNode extends GridNode {
  readonly kind: NodeKind = "power";
  readonly consumesBolt = false;
  readonly bonusFraction: number;

  constructor(bonusFraction: number = NODE_BASE.powerNodeBonusPerInstance) {
    super();
    this.bonusFraction = bonusFraction;
  }

  onBoltEnter(bolt: Bolt, _context: NodeEnterContext): BoltOutcome {
    bolt.value = bolt.value.mul(1 + this.bonusFraction);
    return { kind: "continue", bolt };
  }
}
