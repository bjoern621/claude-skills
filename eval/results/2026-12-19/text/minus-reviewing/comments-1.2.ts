/**
 * Limits how often an action can run.
 * The bucket starts full and refills continuously at a fixed rate, up to its capacity.
 * Each action takes one or more tokens and fails while too few remain.
 */
export class TokenBucket {
  private tokens: number; // Fractional between calls, since refill adds partial tokens.
  private lastRefill: number; // ms, as returned by now().

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Sets the largest burst.
   * @param refillPerSecond Tokens added per second. Must not be negative (unchecked): a negative rate drains the bucket.
   * @param now Clock in milliseconds, Date.now by default. Tests can pass a fake clock.
   *   Must not run backwards: a step back removes tokens.
   * @throws RangeError if capacity is zero or less.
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
   * Returns true if the tokens were taken, false otherwise.
   * A failed call takes no tokens.
   * A count above capacity always fails.
   * @param count Tokens to take, 1 by default. Must not be negative (unchecked):
   *   a negative count adds tokens past capacity.
   */
  tryTake(count = 1): boolean {
    // Refills lazily on each call. The bucket runs no timer.
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  // Adds the tokens earned since the last refill, capped at capacity.
  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // Seconds.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
