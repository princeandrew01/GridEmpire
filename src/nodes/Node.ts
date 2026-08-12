/**
 * Abstract base for everything that can sit in a GridBlock and act on a
 * bolt (doc, Design Philosophy: "you have a base grid block then you have
 * a node object that can be placed in that block, then you have things
 * like bolt_enters function that will then determine if a node is in the
 * block and pass the bolt_enters to the node itself").
 *
 * `GridBlock.enterBolt` is the "bolt_enters" hook described in the doc: it
 * checks whether a node occupies the block and, if so, delegates to that
 * node's `onBoltEnter`. A node never touches the Hero or the research
 * system directly — it returns an `outcome` describing what happened to
 * the bolt(s), plus optional `NodeEffect`s (EXP, research speed, ...) for
 * whatever orchestrates the tick (GameLoop / BoltManager) to apply. This
 * keeps nodes reusable/testable in isolation, and keeps the dependency
 * direction one-way (engine -> node, never node -> hero).
 */
import type { Bolt } from "../bolt/Bolt";
import type { Direction } from "../grid/Direction";

export type NodeKind =
  | "power"
  | "agility"
  | "compressed"
  | "rightAngleJunction"
  | "tJunction"
  | "threeWayJunction"
  | "empire"
  | "researchSpeed";

export type NodeEffect =
  | { type: "exp"; amount: number }
  | { type: "researchSpeedBonus"; bonusFraction: number };

export type BoltOutcome =
  /** Bolt keeps travelling in its current direction, possibly with a mutated value/compressed flag. */
  | { kind: "continue"; bolt: Bolt }
  /** Bolt keeps travelling but changes direction (junctions that don't split). */
  | { kind: "redirect"; bolt: Bolt }
  /** Original bolt is consumed and replaced by 1+ new bolts (T-junction, 3-way junction). */
  | { kind: "split"; bolts: Bolt[] }
  /** Bolt is fully consumed by the node (Empire Node, Research Speed Node, or an absorbing node). */
  | { kind: "absorbed"; effects?: NodeEffect[] };

export interface NodeEnterContext {
  /** Tile index (relative to the firing hero) the bolt just entered. */
  tileIndex: number;
  /** Direction the bolt was travelling when it entered this block. */
  incomingDirection: Direction;
}

export abstract class GridNode {
  abstract readonly kind: NodeKind;
  /** True for nodes that always fully consume a bolt (Empire, Research Speed). */
  abstract readonly consumesBolt: boolean;

  abstract onBoltEnter(bolt: Bolt, context: NodeEnterContext): BoltOutcome;
}
