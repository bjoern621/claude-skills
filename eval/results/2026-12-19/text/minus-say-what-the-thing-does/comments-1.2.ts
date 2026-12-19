/**
 * Rate limiter that holds up to `capacity` tokens and refills them at a steady rate.
 * The bucket starts full.
 * Tokens accrue on each call to tryTake(), with no timer running between calls.
 * The count grows continuously and can hold a fraction of a token.
 */
export class TokenBucket {
  private tokens: number; // Can hold a fraction of a token. Never above capacity after a refill.
  private lastRefill: number; // Reading of `now` in ms at the last refill.

  /**
   * @param capacity Maximum number of tokens held. Must be positive.
   * @param refillPerSecond Tokens added per second. Should be non-negative, since a negative rate drains the bucket.
   * @param now Clock in milliseconds, injectable for tests.
   *   Should never decrease, since a step back removes tokens.
   *   Date.now follows the system clock and steps back when someone sets that clock back.
   * @throws {RangeError} If capacity is zero or negative.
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
   * Takes `count` tokens if the bucket holds that many after refilling.
   * Returns true if it took them, false otherwise.
   * A false result takes no tokens.
   * A count above capacity always returns false.
   * @param count Tokens to take. Must not be negative, since a negative count pushes the bucket above capacity until the next refill.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds. Negative if the clock stepped back, which removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
