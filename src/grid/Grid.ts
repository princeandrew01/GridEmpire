import { GRID } from "../config/constants";
import { GridBlock } from "./GridBlock";

/**
 * The hero always occupies (0,0); every other block's coordinate is
 * relative to that (matches how `Bolt` already tracks origin + direction
 * offsets). Blocks are stored in a Map rather than a fixed 2D array so
 * `resize` (Research #5, "Grid Size") can grow the grid outward later
 * without reallocating/rebuilding what's already placed.
 */
function key(row: number, col: number): string {
  return `${row},${col}`;
}

export class Grid {
  private blocks = new Map<string, GridBlock>();
  /** Current radius: blocks exist for row/col in [-radius, radius]. Size is always `2*radius + 1`. */
  radius: number;

  constructor(initialSize: number = GRID.initialSize) {
    if (initialSize < 1 || initialSize % 2 === 0) {
      throw new RangeError(`Grid size must be a positive odd number, got ${initialSize}`);
    }
    this.radius = (initialSize - 1) / 2;
    this.fillTo(this.radius);
  }

  get size(): number {
    return this.radius * 2 + 1;
  }

  private fillTo(radius: number): void {
    for (let row = -radius; row <= radius; row++) {
      for (let col = -radius; col <= radius; col++) {
        const k = key(row, col);
        if (!this.blocks.has(k)) this.blocks.set(k, new GridBlock(row, col));
      }
    }
  }

  /** Grows the grid outward by one ring per unit increase in size (Research #5). Never shrinks. */
  resize(newSize: number): void {
    if (newSize < this.size) {
      throw new RangeError(`Grid cannot shrink (current size ${this.size}, requested ${newSize})`);
    }
    if (newSize % 2 === 0) {
      throw new RangeError(`Grid size must stay odd, got ${newSize}`);
    }
    this.radius = (newSize - 1) / 2;
    this.fillTo(this.radius);
  }

  isInBounds(row: number, col: number): boolean {
    return Math.abs(row) <= this.radius && Math.abs(col) <= this.radius;
  }

  getBlock(row: number, col: number): GridBlock | undefined {
    return this.blocks.get(key(row, col));
  }

  get heroBlock(): GridBlock {
    // Always exists: (0,0) is filled by the constructor for any valid radius >= 0.
    return this.getBlock(0, 0)!;
  }

  *allBlocks(): IterableIterator<GridBlock> {
    yield* this.blocks.values();
  }
}
