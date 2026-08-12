/**
 * Single point of contact with the arbitrary-precision number library.
 *
 * Design doc: "Break Infinity library should be used by default even if not
 * used [yet]." All resource-scale values (electricity, EXP, research cost,
 * power cores, ...) should be typed `BigNumber` and constructed via
 * `bignum(...)`, rather than importing `break_infinity.js` directly all over
 * the codebase — if we ever need to swap the library, this is the only file
 * that changes.
 */
import Decimal from "break_infinity.js";

export type BigNumber = Decimal;
export const BigNumber = Decimal;

/** Convenience constructor: `bignum(5)`, `bignum("1e50")`, `bignum(otherDecimal)`. */
export function bignum(value: Decimal | number | string): BigNumber {
  return new Decimal(value);
}
