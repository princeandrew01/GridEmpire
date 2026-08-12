/**
 * A single in-flight bolt of electricity, physically travelling the grid
 * one tile at a time (doc: "Mechanics" / "Speed").
 *
 * Position is modeled as continuous `distanceTraveled` (in tiles) along a
 * straight ray from `originRow`/`originCol` in `direction`, rather than a
 * discrete tile index — this is what lets speed upgrades produce the
 * doc's fractional-tiles-per-tick behavior (worked example: at 1.5
 * tiles/s, t=1 sits between tile 1 and 2, t=2 lands past tile 3).
 * `currentTileIndex` (= floor(distanceTraveled)) is the discrete cell the
 * bolt currently occupies; index 0 is the hero's own cell.
 */
import { bignum, type BigNumber } from "../core/BigNumber";
import { COMPRESSED } from "../config/constants";
import { offsetFor, type Direction } from "../grid/Direction";

let nextBoltId = 1;

export interface BoltPosition {
  row: number;
  col: number;
}

export class Bolt {
  readonly id: number;
  readonly originRow: number;
  readonly originCol: number;
  readonly direction: Direction;

  speedTilesPerSecond: number;
  value: BigNumber;
  compressed: boolean;
  /**
   * The hero's current compressed-amount multiplier bonus (from Knowledge,
   * doc's "50% base + 10%/Knowledge point"), baked in at fire time so
   * Compressed Nodes can apply it without depending on the Hero directly.
   */
  compressedMultiplierBonus: number;

  distanceTraveled: number;
  /** Highest tile index whose node effects have already been applied. */
  private lastProcessedTileIndex: number;

  constructor(params: {
    originRow: number;
    originCol: number;
    direction: Direction;
    speedTilesPerSecond: number;
    value: BigNumber | number;
    compressed?: boolean;
    compressedMultiplierBonus?: number;
    /** Carried-over travel distance past the spawn tile, for bolts continuing from a redirect/split. Defaults to 0. */
    initialDistanceTraveled?: number;
  }) {
    this.id = nextBoltId++;
    this.originRow = params.originRow;
    this.originCol = params.originCol;
    this.direction = params.direction;
    this.speedTilesPerSecond = params.speedTilesPerSecond;
    this.value = bignum(params.value);
    this.compressed = params.compressed ?? false;
    this.compressedMultiplierBonus = params.compressedMultiplierBonus ?? COMPRESSED.baseMultiplierBonus;
    this.distanceTraveled = params.initialDistanceTraveled ?? 0;
    this.lastProcessedTileIndex = Math.floor(this.distanceTraveled);
  }

  get currentTileIndex(): number {
    return Math.floor(this.distanceTraveled);
  }

  positionAtTileIndex(tileIndex: number): BoltPosition {
    const offset = offsetFor(this.direction);
    return {
      row: this.originRow + offset.dRow * tileIndex,
      col: this.originCol + offset.dCol * tileIndex,
    };
  }

  get position(): BoltPosition {
    return this.positionAtTileIndex(this.currentTileIndex);
  }

  /**
   * Advances travel by `deltaSeconds`, returning every new tile index
   * (in order, could be more than one if speed/deltaTime is large) that
   * hasn't had its node effects applied yet.
   */
  advance(deltaSeconds: number): number[] {
    this.distanceTraveled += this.speedTilesPerSecond * deltaSeconds;
    const newIndex = this.currentTileIndex;
    const crossed: number[] = [];
    for (let i = this.lastProcessedTileIndex + 1; i <= newIndex; i++) crossed.push(i);
    this.lastProcessedTileIndex = newIndex;
    return crossed;
  }

  /**
   * Builds a new bolt continuing on from a redirect or split at `tileIndex`,
   * preserving fractional overshoot distance so the new leg's timing stays
   * seamless rather than snapping to a whole-tile boundary.
   */
  static continueFrom(
    bolt: Bolt,
    tileIndex: number,
    params: {
      direction: Direction;
      value: BigNumber | number;
      compressed?: boolean;
      speedTilesPerSecond?: number;
    },
  ): Bolt {
    const { row, col } = bolt.positionAtTileIndex(tileIndex);
    const overshoot = bolt.distanceTraveled - tileIndex;
    return new Bolt({
      originRow: row,
      originCol: col,
      direction: params.direction,
      speedTilesPerSecond: params.speedTilesPerSecond ?? bolt.speedTilesPerSecond,
      value: params.value,
      compressed: params.compressed ?? bolt.compressed,
      compressedMultiplierBonus: bolt.compressedMultiplierBonus,
      initialDistanceTraveled: overshoot,
    });
  }
}
