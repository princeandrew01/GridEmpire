import { describe, expect, it } from "vitest";
import { Bolt } from "./Bolt";
import { BoltManager } from "./BoltManager";
import { Direction } from "../grid/Direction";
import { Grid } from "../grid/Grid";
import { EmpireNode } from "../nodes/EmpireNode";
import { PowerNode } from "../nodes/PowerNode";

describe("BoltManager + Grid (doc's worked travel example)", () => {
  it("takes exactly 3 one-second ticks to reach a node 3 tiles south at 1 tile/s", () => {
    // doc: "the bolt hits the first tile at (t=1), the second tile 1
    // second later (t=2s), and arrives at the node at t=3s."
    const grid = new Grid(9); // oversized so the node fits (doc's example exceeds the default 5x5 radius)
    grid.getBlock(3, 0)!.placeNode(new EmpireNode());

    const manager = new BoltManager();
    manager.spawn(
      new Bolt({ originRow: 0, originCol: 0, direction: Direction.South, speedTilesPerSecond: 1, value: 10 }),
    );

    expect(manager.tick(1, grid)).toEqual([]); // t=1: reaches empty tile 1
    expect(manager.activeCount).toBe(1);

    expect(manager.tick(1, grid)).toEqual([]); // t=2: reaches empty tile 2
    expect(manager.activeCount).toBe(1);

    const absorbedAtT3 = manager.tick(1, grid); // t=3: reaches the node
    expect(absorbedAtT3).toHaveLength(1);
    expect(absorbedAtT3[0].effects).toEqual([{ type: "exp", amount: Math.log10(10) }]);
    expect(manager.activeCount).toBe(0);
  });

  it("applies two stacked Power Nodes additively (each +10%) before reaching an Empire Node", () => {
    // doc: "5 Power Nodes at 10% each, the bolt at the end will be 50% stronger" -> additive, not compounded.
    const grid = new Grid(5);
    grid.getBlock(1, 0)!.placeNode(new PowerNode(0.1));
    grid.getBlock(2, 0)!.placeNode(new EmpireNode());

    const manager = new BoltManager();
    manager.spawn(
      new Bolt({ originRow: 0, originCol: 0, direction: Direction.South, speedTilesPerSecond: 1, value: 10 }),
    );

    manager.tick(1, grid); // through the Power Node: 10 -> 11
    const events = manager.tick(1, grid); // through the Empire Node: log10(11)

    expect(events).toHaveLength(1);
    const effect = events[0].effects[0];
    expect(effect.type).toBe("exp");
    expect((effect as { type: "exp"; amount: number }).amount).toBeCloseTo(Math.log10(11), 10);
  });
});
