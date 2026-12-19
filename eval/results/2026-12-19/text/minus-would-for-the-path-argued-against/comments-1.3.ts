/**
 * Rate-limits calls with a bucket of up to `capacity` tokens that refills at a steady rate.
 * Each call takes tokens from the bucket.
 * A call that finds too few tokens fails at once without waiting.
 * The bucket starts full.
 */
export class TokenBucket {
  private tokens: number; // Fractional between calls, capped at `capacity`.
  private lastRefill: number; // Milliseconds, from `now()`.

  /**
   * Creates a full bucket.
   * @param capacity Maximum number of tokens. Must be positive.
   * @param refillPerSecond Tokens added per second. 0 means that the bucket never refills.
   *   Must not be negative: a negative rate drains the bucket.
   * @param now Clock in milliseconds, `Date.now` by default. Pass a fake clock to control refills in tests.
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
   * Adds the tokens earned since the last call, then takes `count` tokens if the bucket holds that many.
   * Returns true if the tokens were taken, false otherwise.
   * A failed call takes no tokens.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take, 1 by default. Must not be negative: a negative count adds tokens past `capacity`.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds. A wall clock that steps back yields a negative value and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
