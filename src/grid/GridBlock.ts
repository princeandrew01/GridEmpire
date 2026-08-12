import type { Bolt } from "../bolt/Bolt";
import type { BoltOutcome, GridNode, NodeEnterContext } from "../nodes/Node";

/**
 * A single grid cell. Holds at most one node. This is the "bolt_enters"
 * hook from the design doc: an empty block just passes a bolt through
 * unchanged; an occupied block delegates entirely to its node.
 */
export class GridBlock {
  readonly row: number;
  readonly col: number;
  private _node: GridNode | null = null;

  constructor(row: number, col: number) {
    this.row = row;
    this.col = col;
  }

  get node(): GridNode | null {
    return this._node;
  }

  hasNode(): boolean {
    return this._node !== null;
  }

  placeNode(node: GridNode): void {
    if (this._node) {
      throw new Error(`GridBlock (${this.row},${this.col}) already has a node (${this._node.kind})`);
    }
    this._node = node;
  }

  removeNode(): GridNode | null {
    const removed = this._node;
    this._node = null;
    return removed;
  }

  /** doc's "bolt_enters" — determines if a node is in the block and passes the bolt to it. */
  enterBolt(bolt: Bolt, context: NodeEnterContext): BoltOutcome {
    if (!this._node) return { kind: "continue", bolt };
    return this._node.onBoltEnter(bolt, context);
  }
}
