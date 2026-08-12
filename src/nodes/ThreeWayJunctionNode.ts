import { Bolt } from "../bolt/Bolt";
import { NODE_BASE } from "../config/constants";
import { leftOf, rightOf } from "../grid/Direction";
import { GridNode, type BoltOutcome, type NodeEnterContext, type NodeKind } from "./Node";

/**
 * Splits a bolt left, right, and straight through, each leg weakened to
 * `efficiencyFraction` of the original value (doc: starts at 33.33%,
 * upgradeable via "3-way junction efficiency" research up to 100%/leg).
 */
export class ThreeWayJunctionNode extends GridNode {
  readonly kind: NodeKind = "threeWayJunction";
  readonly consumesBolt = false;
  efficiencyFraction: number;

  constructor(efficiencyFraction: number = NODE_BASE.threeWayJunctionEfficiency) {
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
    const straight = Bolt.continueFrom(bolt, context.tileIndex, {
      direction: context.incomingDirection,
      value: splitValue,
    });
    return { kind: "split", bolts: [left, right, straight] };
  }
}
