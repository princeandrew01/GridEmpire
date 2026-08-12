/**
 * The player character. Sole electricity source on the grid (doc: "the
 * player character is now the sole electricity source"). Holds attributes,
 * level/EXP, stamina, and facing direction, and is the thing that spawns
 * `Bolt`s when fired.
 *
 * OPEN QUESTION (flagging rather than guessing): the Research table prices
 * things in "electricity" as a spendable cost, but no node type in the doc
 * deposits electricity into a persistent stockpile the way Empire Node
 * deposits EXP — only Empire Node (-> EXP) and Research Speed Node (-> a
 * transient speed bonus) consume bolts today. Whether there's a separate
 * "electricity bank" sink, or research is meant to spend from something
 * else entirely, needs confirming before the Research system gets built.
 * Hero deliberately does NOT track an electricity stockpile yet.
 */
import { bignum, type BigNumber } from "../core/BigNumber";
import { Bolt } from "../bolt/Bolt";
import { Direction } from "../grid/Direction";
import { type AttributeName, LEVELING, STAMINA } from "../config/constants";
import {
  boltSpeedTilesPerSecond,
  compressedChance,
  compressedMultiplierBonus,
  electricityPerBolt,
  expRequiredForLevel,
  maxStamina,
  resetExpMultiplier,
  staminaRegenPerSecond,
} from "../config/formulas";

export interface Attributes {
  strength: number;
  agility: number;
  intelligence: number;
  knowledge: number;
  vitality: number;
  spirit: number;
}

function zeroAttributes(): Attributes {
  return { strength: 0, agility: 0, intelligence: 0, knowledge: 0, vitality: 0, spirit: 0 };
}

export interface LevelUpEvent {
  newLevel: number;
  attributePointsAwarded: number;
  skillPointsAwarded: number;
}

export class Hero {
  attributes: Attributes = zeroAttributes();

  level = LEVELING.startLevel;
  levelCap = LEVELING.initialCap;
  exp: BigNumber = bignum(0);

  unspentAttributePoints = 0;
  unspentSkillPoints = 0;

  stamina: number;
  facing: Direction = Direction.South;

  resetCount = 0;

  /** Injectable for deterministic tests; defaults to real randomness. */
  private rollCompressedChance: () => number;

  constructor(options: { rollCompressedChance?: () => number } = {}) {
    this.rollCompressedChance = options.rollCompressedChance ?? Math.random;
    this.stamina = this.maxStamina;
  }

  get maxStamina(): number {
    return maxStamina(this.attributes.vitality, this.level);
  }

  get staminaRegenPerSecond(): number {
    return staminaRegenPerSecond(this.attributes.spirit, this.level);
  }

  /** Advances stamina regen by `deltaSeconds`. Does not move bolts — that's the GameLoop/BoltManager's job. */
  tick(deltaSeconds: number): void {
    this.stamina = Math.min(this.maxStamina, this.stamina + this.staminaRegenPerSecond * deltaSeconds);
  }

  canFireBolt(staminaCostPerBolt: number = STAMINA.costPerBolt): boolean {
    return this.stamina >= staminaCostPerBolt;
  }

  /**
   * Spends stamina and spawns a bolt travelling in `this.facing` from the
   * hero's cell (0,0), stats baked in at fire time. Returns `null` if
   * stamina is insufficient.
   */
  fireBolt(staminaCostPerBolt: number = STAMINA.costPerBolt): Bolt | null {
    if (!this.canFireBolt(staminaCostPerBolt)) return null;
    this.stamina -= staminaCostPerBolt;

    const value = electricityPerBolt(this.attributes.strength, this.level);
    const speed = boltSpeedTilesPerSecond(this.attributes.agility, this.level);
    const multiplierBonus = compressedMultiplierBonus(this.attributes.knowledge, this.level);
    const { chance, overflowMultiplierBonus } = compressedChance(this.attributes.intelligence, this.level);

    const compressed = this.rollCompressedChance() < chance;
    const totalMultiplierBonus = multiplierBonus + (compressed ? overflowMultiplierBonus : 0);

    return new Bolt({
      originRow: 0,
      originCol: 0,
      direction: this.facing,
      speedTilesPerSecond: speed,
      value: compressed ? value * (1 + totalMultiplierBonus) : value,
      compressed,
      compressedMultiplierBonus: totalMultiplierBonus,
    });
  }

  /** Applies the Reset EXP multiplier (doc: "flat x2 exp multiplier each reset") to a raw EXP gain. */
  private applyResetMultiplier(rawExp: number): number {
    return rawExp * resetExpMultiplier(this.resetCount);
  }

  /** Grants EXP (already log10'd by Empire Node), applying reset multiplier, and processes any resulting level-ups. */
  gainExp(rawExp: number): LevelUpEvent[] {
    if (rawExp <= 0) return [];
    this.exp = this.exp.add(this.applyResetMultiplier(rawExp));
    return this.processLevelUps();
  }

  private processLevelUps(): LevelUpEvent[] {
    const events: LevelUpEvent[] = [];
    while (this.level < this.levelCap) {
      const required = expRequiredForLevel(this.level);
      if (this.exp.lt(required)) break;
      this.exp = this.exp.sub(required);
      this.level += 1;
      const attributePointsAwarded = LEVELING.attributePointsPerLevel;
      const skillPointsAwarded = LEVELING.skillPointsPerLevel;
      this.unspentAttributePoints += attributePointsAwarded;
      this.unspentSkillPoints += skillPointsAwarded;
      events.push({ newLevel: this.level, attributePointsAwarded, skillPointsAwarded });
    }
    return events;
  }

  spendAttributePoints(attribute: AttributeName, points: number): void {
    if (points <= 0) throw new RangeError(`points must be positive, got ${points}`);
    if (points > this.unspentAttributePoints) {
      throw new RangeError(
        `Cannot spend ${points} attribute points, only ${this.unspentAttributePoints} available`,
      );
    }
    this.attributes[attribute] += points;
    this.unspentAttributePoints -= points;
  }

  /**
   * Resets level/EXP/attribute points (doc: "Reset / Prestige"). Skill tree
   * points are the skill system's responsibility to clear when it exists.
   * Research is explicitly NOT touched here — it persists across resets.
   */
  reset(): void {
    this.level = LEVELING.startLevel;
    this.exp = bignum(0);
    this.attributes = zeroAttributes();
    this.unspentAttributePoints = 0;
    this.unspentSkillPoints = 0;
    this.resetCount += 1;
    this.stamina = this.maxStamina;
  }
}
