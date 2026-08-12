import type { Bolt } from "../bolt/Bolt";
import { empireNodeExpPerSecond } from "../config/formulas";
import { GridNode, type BoltOutcome, type NodeEnterContext, type NodeKind } from "./Node";

/**
 * The hero's primary EXP source. Fully consumes every bolt that reaches it
 * and converts its value to EXP via log10 (doc: "log10(electricity) = exp
 * per second").
 */
export class EmpireNode extends GridNode {
  readonly kind: NodeKind = "empire";
  readonly consumesBolt = true;

  onBoltEnter(bolt: Bolt, _context: NodeEnterContext): BoltOutcome {
    return { kind: "absorbed", effects: [{ type: "exp", amount: empireNodeExpPerSecond(bolt.value) }] };
  }
}
