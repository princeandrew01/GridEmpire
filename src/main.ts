/**
 * Bootstrap only — no real UI yet (that's a later chunk). This wires the
 * engine pieces together into a running headless simulation (hero
 * auto-firing bolts south into a single Empire Node) and mirrors state to
 * a debug `<pre>` block + the console so the architecture can be sanity
 * checked before any rendering work starts.
 */
import "./style.css";
import { AUTO_PRODUCE, STAMINA } from "./config/constants";
import { autoProduceBoltsPerTick } from "./config/formulas";
import { Direction } from "./grid/Direction";
import { Grid } from "./grid/Grid";
import { Hero } from "./entities/Hero";
import { BoltManager } from "./bolt/BoltManager";
import { GameLoop } from "./core/GameLoop";
import { EmpireNode } from "./nodes/EmpireNode";

const hero = new Hero();
hero.facing = Direction.South;

const grid = new Grid();
// Placed 2 tiles south (the farthest that still fits on the default 5x5
// board, radius 2) — the doc's own worked example uses a node 3 tiles out,
// which doesn't fit an initial radius-2 grid; that exact case is covered
// on an oversized grid in the bolt-travel test instead. See formulas.ts /
// BoltManager for the underlying timing this exercises either way.
grid.getBlock(2, 0)!.placeNode(new EmpireNode());

const boltManager = new BoltManager();

const log: string[] = [];
function pushLog(line: string): void {
  log.push(line);
  if (log.length > 12) log.shift();
  console.log(line);
}

let autoProduceElapsedSeconds = 0;

function fireAutoProduceBolts(): void {
  const boltsThisTick = autoProduceBoltsPerTick(hero.level);
  for (let i = 0; i < boltsThisTick; i++) {
    const bolt = hero.fireBolt(STAMINA.costPerBolt);
    if (!bolt) break; // stamina-gated
    boltManager.spawn(bolt);
  }
}

document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
  <h1>Universal Power Extractor</h1>
  <p>Engine skeleton running headless — no UI yet. See <code>src/main.ts</code>.</p>
  <pre id="debug"></pre>
`;

const debugEl = document.querySelector<HTMLPreElement>("#debug");
let debugRefreshAccumulator = 0;

function refreshDebugPanel(): void {
  if (!debugEl) return;
  const lines = [
    `level ${hero.level} (cap ${hero.levelCap})  exp ${hero.exp.toString()}`,
    `stamina ${hero.stamina.toFixed(1)} / ${hero.maxStamina.toFixed(1)}`,
    `active bolts: ${boltManager.activeCount}`,
    "",
    ...log,
  ];
  debugEl.textContent = lines.join("\n");
}

const gameLoop = new GameLoop((deltaSeconds) => {
  hero.tick(deltaSeconds);

  autoProduceElapsedSeconds += deltaSeconds;
  while (autoProduceElapsedSeconds >= AUTO_PRODUCE.baseIntervalSeconds) {
    autoProduceElapsedSeconds -= AUTO_PRODUCE.baseIntervalSeconds;
    fireAutoProduceBolts();
  }

  const absorbedEvents = boltManager.tick(deltaSeconds, grid);
  for (const event of absorbedEvents) {
    for (const effect of event.effects) {
      if (effect.type === "exp") {
        const levelUps = hero.gainExp(effect.amount);
        for (const levelUp of levelUps) {
          pushLog(
            `LEVEL UP -> ${levelUp.newLevel} (+${levelUp.attributePointsAwarded} attr, +${levelUp.skillPointsAwarded} skill)`,
          );
        }
      } else if (effect.type === "researchSpeedBonus") {
        pushLog(`research speed bonus tick: +${(effect.bonusFraction * 100).toFixed(1)}%`);
      }
    }
  }

  debugRefreshAccumulator += deltaSeconds;
  if (debugRefreshAccumulator >= 0.2) {
    debugRefreshAccumulator = 0;
    refreshDebugPanel();
  }
});

pushLog("Engine bootstrapped. Hero facing South, Empire Node at (2,0).");
refreshDebugPanel();
gameLoop.start();

// Handy for poking at live state from the devtools console during development.
declare global {
  interface Window {
    __game?: { hero: Hero; grid: Grid; boltManager: BoltManager; gameLoop: GameLoop };
  }
}
window.__game = { hero, grid, boltManager, gameLoop };
