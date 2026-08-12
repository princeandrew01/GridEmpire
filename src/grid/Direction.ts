/**
 * Grid coordinates are (row, col), row increasing southward, col increasing
 * eastward — i.e. screen/array order, not math (x,y). All four cardinal
 * directions the hero can face, and the tile offset each one moves a bolt.
 */
/**
 * Plain const-object union instead of `enum` — this project's tsconfig has
 * `erasableSyntaxOnly` on (matches Node's native TS type-stripping, no
 * enum/parameter-property runtime sugar), so this is the erasable
 * equivalent of a string enum: `Direction.North` still works as a value,
 * and `Direction` still works as a type.
 */
export const Direction = {
  North: "North",
  East: "East",
  South: "South",
  West: "West",
} as const;
export type Direction = (typeof Direction)[keyof typeof Direction];

export interface TileOffset {
  readonly dRow: number;
  readonly dCol: number;
}

const OFFSETS: Readonly<Record<Direction, TileOffset>> = {
  [Direction.North]: { dRow: -1, dCol: 0 },
  [Direction.South]: { dRow: 1, dCol: 0 },
  [Direction.East]: { dRow: 0, dCol: 1 },
  [Direction.West]: { dRow: 0, dCol: -1 },
};

export function offsetFor(direction: Direction): TileOffset {
  return OFFSETS[direction];
}

export function opposite(direction: Direction): Direction {
  switch (direction) {
    case Direction.North:
      return Direction.South;
    case Direction.South:
      return Direction.North;
    case Direction.East:
      return Direction.West;
    case Direction.West:
      return Direction.East;
  }
}

/** The direction 90 degrees clockwise from `direction` (e.g. South -> West). */
export function rotateClockwise(direction: Direction): Direction {
  switch (direction) {
    case Direction.North:
      return Direction.East;
    case Direction.East:
      return Direction.South;
    case Direction.South:
      return Direction.West;
    case Direction.West:
      return Direction.North;
  }
}

/** The direction 90 degrees counter-clockwise from `direction`. */
export function rotateCounterClockwise(direction: Direction): Direction {
  return rotateClockwise(rotateClockwise(rotateClockwise(direction)));
}

/**
 * "Left" and "right" relative to travel direction, as used by T-Junction /
 * 3-Way Junction (doc: bolt travelling south splits east+west, i.e. its
 * right and left respectively).
 */
export function leftOf(direction: Direction): Direction {
  return rotateCounterClockwise(direction);
}

export function rightOf(direction: Direction): Direction {
  return rotateClockwise(direction);
}

export const ALL_DIRECTIONS: readonly Direction[] = [
  Direction.North,
  Direction.East,
  Direction.South,
  Direction.West,
];
