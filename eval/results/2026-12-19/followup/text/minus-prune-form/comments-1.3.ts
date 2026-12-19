/**
 * Limits the rate of an action: each call takes tokens from a bucket that refills at a steady rate.
 * The bucket starts full.
 * A burst can take up to `capacity` tokens at once.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since refill adds tokens in proportion to the elapsed time.
  private lastRefill: number; // Timestamp in ms from `now()`.

  /**
   * @param capacity - Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond - Tokens added per second, fractions allowed.
   *   Should be zero or more: a negative rate drains the bucket below zero.
   * @param now - Clock in milliseconds. Defaults to `Date.now`.
   *   `Date.now` follows the system clock, which can step back.
   *   A step back removes tokens in proportion to its length.
   *   Pass `performance.now` for a clock that never steps back, or a fake clock in tests.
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
   * Returns true if it took them, false otherwise.
   * A refused call takes nothing.
   * A `count` above `capacity` always returns false.
   * @param count - Tokens to take. Defaults to 1.
   *   Should be positive: a negative count adds tokens past `capacity`.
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
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
