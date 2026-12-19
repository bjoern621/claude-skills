/**
 * TokenBucket limits how often an action runs.
 * Each action takes tokens from the bucket.
 * The bucket refills at a steady rate, up to its capacity.
 * It starts full and allows a burst of up to `capacity` tokens at once.
 */
export class TokenBucket {
  // Fractional, since refill adds tokens in proportion to the elapsed time.
  private tokens: number;
  // Clock reading in ms at the last refill.
  private lastRefill: number;

  /**
   * Creates a full bucket.
   * @param capacity - Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond - Tokens added per second. Should be non-negative. A negative rate drains the bucket.
   * @param now - Clock in milliseconds, `Date.now` by default. Tests may pass a fake clock.
   *   The clock should never run backwards. A step back removes tokens.
   * @throws RangeError if `capacity` is zero or negative.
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
   * Adds the tokens refilled since the last call, then takes `count` tokens if the bucket holds that many.
   * Takes nothing otherwise.
   * A count above the capacity always fails.
   * @param count - Tokens to take, 1 by default. Should be non-negative. A negative count adds tokens past the capacity.
   * @returns true if it took the tokens, false otherwise.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000;
    // The cap keeps idle time from banking more than one full burst.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
