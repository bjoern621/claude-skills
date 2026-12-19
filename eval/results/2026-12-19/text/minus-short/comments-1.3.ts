/**
 * Rate-limits callers by handing out tokens that refill at a steady rate.
 * The bucket starts full and holds at most `capacity` tokens.
 * Refill happens on each call to `tryTake`. The bucket runs no timer.
 */
export class TokenBucket {
  private tokens: number; // Fractional between calls, since refill adds elapsed seconds times the rate.
  private lastRefill: number; // Reading of `now` at the last refill, in ms.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. It also sets the largest burst that one `tryTake` can claim. Must be positive.
   * @param refillPerSecond Tokens added per second. Should be zero or positive: a negative rate drains the bucket below zero on every call.
   * @param now Clock in milliseconds. Defaults to `Date.now`. Pass a fake clock to control time in tests.
   * @throws RangeError if `capacity` is zero or less.
   */
  constructor(
    private readonly capacity: number,
    private readonly refillPerSecond: number,
    private readonly now: () => number = Date.now,
  ) {
    if (capacity <= 0) throw new RangeError("capacity must be positive");
    this.tokens = capacity;
    this.lastRefill = now();
  }

  /**
   * Takes `count` tokens if the bucket holds that many.
   * Refills the bucket for the time passed since the last call before it checks.
   * @param count Tokens to take. Should be positive: a negative count adds tokens past `capacity` until the next refill caps them. A count above `capacity` always fails.
   * @returns true if the tokens were taken, false otherwise. A failed call takes nothing.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  /** Adds tokens for the time since the last refill, capped at `capacity`. */
  private refill(): void {
    const t = this.now();
    // ms to seconds, to match refillPerSecond.
    // Date.now follows the system clock. A backward jump makes elapsed negative and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    // The cap keeps a long idle period from banking a burst larger than capacity.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
