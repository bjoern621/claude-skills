/**
 * Limits the rate of events.
 * Each event takes tokens from the bucket.
 * Tokens refill at a steady rate up to the capacity.
 * The bucket starts full, so a burst up to the capacity passes at once.
 */
export class TokenBucket {
  private tokens: number; // Fractional. Partial refills add up across calls.
  private lastRefill: number; // Reading of `now` at the last refill, in ms.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Fractions allowed.
   *   Should not be negative: a negative rate drains the bucket.
   * @param now Clock in milliseconds, `Date.now` by default.
   *   Tests can pass a fake clock.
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
   * Takes `count` tokens if the bucket holds that many.
   * A failed call takes nothing.
   * A count above the capacity always fails.
   * @param count Tokens to take, 1 by default.
   *   Should be positive: a negative count adds tokens.
   * @returns true if the tokens were taken, false otherwise.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds. A clock that steps back makes this negative and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
