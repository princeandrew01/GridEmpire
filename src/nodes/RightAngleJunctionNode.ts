import { Bolt } from "../bolt/Bolt";
import { leftOf, rightOf } from "../grid/Direction";
import { GridNode, type BoltOutcome, type NodeEnterContext, type NodeKind } from "./Node";

export type TurnDirection = "left" | "right";

/**
 * Curves a bolt 90 degrees. Player-configurable which way it turns (doc:
 * "this node can be turned in whatever direction the user would like").
 * No value loss — full efficiency, unlike the splitting junctions.
 */
export class RightAngleJunctionNode extends GridNode {
  readonly kind: NodeKind = "rightAngleJunction";
  readonly consumesBolt = false;
  turn: TurnDirection;

  constructor(turn: TurnDirection = "right") {
    super();
    this.turn = turn;
  }

  onBoltEnter(bolt: Bolt, context: NodeEnterContext): BoltOutcome {
    const newDirection =
      this.turn === "left" ? leftOf(context.incomingDirection) : rightOf(context.incomingDirection);
    const redirected = Bolt.continueFrom(bolt, context.tileIndex, {
      direction: newDirection,
      value: bolt.value,
    });
    return { kind: "redirect", bolt: redirected };
  }
}
