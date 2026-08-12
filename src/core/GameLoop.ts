/**
 * Thin, dependency-injected tick driver. Defaults to `requestAnimationFrame`
 * for real browser use, but takes its scheduler/clock as parameters so it
 * can be driven manually (fixed steps) in tests or headless contexts
 * without touching browser globals.
 */
export type FrameCallback = (timestampMs: number) => void;
export type Scheduler = (callback: FrameCallback) => void;

export class GameLoop {
  private running = false;
  private lastTimestampMs: number | null = null;
  private readonly onTick: (deltaSeconds: number) => void;
  private readonly schedule: Scheduler;
  private readonly now: () => number;

  constructor(
    onTick: (deltaSeconds: number) => void,
    schedule: Scheduler = (cb) => {
      requestAnimationFrame(cb);
    },
    now: () => number = () => performance.now(),
  ) {
    this.onTick = onTick;
    this.schedule = schedule;
    this.now = now;
  }

  get isRunning(): boolean {
    return this.running;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTimestampMs = this.now();
    this.schedule(this.frame);
  }

  stop(): void {
    this.running = false;
  }

  private frame: FrameCallback = (timestampMs) => {
    if (!this.running) return;
    const last = this.lastTimestampMs ?? timestampMs;
    const deltaSeconds = (timestampMs - last) / 1000;
    this.lastTimestampMs = timestampMs;
    this.onTick(deltaSeconds);
    this.schedule(this.frame);
  };
}
