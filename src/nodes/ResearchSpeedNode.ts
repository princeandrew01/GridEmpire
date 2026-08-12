import type { Bolt } from "../bolt/Bolt";
import { researchSpeedNodeBonus } from "../config/formulas";
import { GridNode, type BoltOutcome, type NodeEnterContext, type NodeKind } from "./Node";

/**
 * Converts electricity into a research-speed bonus (doc: floor(log10(value)),
 * capped at 100%). Fully consumes every bolt that reaches it.
 */
export class ResearchSpeedNode extends GridNode {
  readonly kind: NodeKind = "researchSpeed";
  readonly consumesBolt = true;

  onBoltEnter(bolt: Bolt, _context: NodeEnterContext): BoltOutcome {
    return {
      kind: "absorbed",
      effects: [{ type: "researchSpeedBonus", bonusFraction: researchSpeedNodeBonus(bolt.value) }],
    };
  }
}
