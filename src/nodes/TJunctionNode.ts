import { Bolt } from "../bolt/Bolt";
import { NODE_BASE } from "../config/constants";
import { leftOf, rightOf } from "../grid/Direction";
import { GridNode, type BoltOutcome, type NodeEnterContext, type NodeKind } from "./Node";

/**
 * Splits a bolt left and right of its travel direction, each leg weakened
 * to `efficiencyFraction` of the original value (doc: starts at 50%,
 * upgradeable via the "T-junction efficiency" research).
 */
export class TJunctionNode extends GridNode {
  readonly kind: NodeKind = "tJunction";
  readonly consumesBolt = false;
  efficiencyFraction: number;

  constructor(efficiencyFraction: number = NODE_BASE.tJunctionEfficiency) {
    super();
    this.efficiencyFraction = efficiencyFraction;
  }

  onBoltEnter(bolt: Bolt, context: NodeEnterContext): BoltOutcome {
    const splitValue = bolt.value.mul(this.efficiencyFraction);
    const left = Bolt.continueFrom(bolt, context.tileIndex, {
      direction: leftOf(context.incomingDirection),
      value: splitValue,
    });
    const right = Bolt.continueFrom(bolt, context.tileIndex, {
      direction: rightOf(context.incomingDirection),
      value: splitValue,
    });
    return { kind: "split", bolts: [left, right] };
  }
}
