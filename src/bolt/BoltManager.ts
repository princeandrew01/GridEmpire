/**
 * Owns every in-flight bolt and advances them each tick, delegating to
 * `GridBlock.enterBolt` for each newly-crossed tile (doc's "bolt_enters").
 *
 * Timing note: when a bolt is redirected or split mid-tick, any further
 * tile-crossings already computed for its old trajectory (via
 * `bolt.advance`) are discarded — the replacement bolt(s) start fresh and
 * get simulated from the next tick onward. At the tick rates this game
 * runs at, that's a sub-tick timing approximation, not a correctness bug;
 * revisit only if a fast bolt hitting several junctions in one tick turns
 * out to feel wrong.
 */
import type { Grid } from "../grid/Grid";
import type { NodeEffect } from "../nodes/Node";
import { Bolt } from "./Bolt";

export interface AbsorbedBoltEvent {
  bolt: Bolt;
  effects: NodeEffect[];
}

export class BoltManager {
  private active: Bolt[] = [];

  spawn(bolt: Bolt): void {
    this.active.push(bolt);
  }

  get activeCount(): number {
    return this.active.length;
  }

  /** Advances every active bolt by `deltaSeconds`, resolving node interactions. Returns effects from any bolt absorbed this tick. */
  tick(deltaSeconds: number, grid: Grid): AbsorbedBoltEvent[] {
    const stillActive: Bolt[] = [];
    const spawnedThisTick: Bolt[] = [];
    const absorbedEvents: AbsorbedBoltEvent[] = [];

    for (const bolt of this.active) {
      const crossedTileIndices = bolt.advance(deltaSeconds);
      let current: Bolt | null = bolt;

      for (const tileIndex of crossedTileIndices) {
        if (!current) break;

        const { row, col } = current.positionAtTileIndex(tileIndex);
        const block = grid.getBlock(row, col);
        if (!block) {
          // Left the grid entirely.
          current = null;
          break;
        }

        const outcome = block.enterBolt(current, { tileIndex, incomingDirection: current.direction });
        switch (outcome.kind) {
          case "continue":
            current = outcome.bolt;
            continue;
          case "redirect":
            spawnedThisTick.push(outcome.bolt);
            current = null;
            break;
          case "split":
            spawnedThisTick.push(...outcome.bolts);
            current = null;
            break;
          case "absorbed":
            absorbedEvents.push({ bolt: current, effects: outcome.effects ?? [] });
            current = null;
            break;
        }
      }

      if (current) stillActive.push(current);
    }

    this.active = [...stillActive, ...spawnedThisTick];
    return absorbedEvents;
  }
}
