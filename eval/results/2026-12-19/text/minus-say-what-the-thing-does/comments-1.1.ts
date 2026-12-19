/**
 * Rate-limits work with the token bucket algorithm.
 * The bucket starts full and refills continuously at a fixed rate up to its capacity.
 * Each call to tryTake() spends tokens.
 */
export class TokenBucket {
  // Fractional between refills, since the refill adds elapsed time times the rate.
  private tokens: number;
  // Timestamp in ms from `now`.
  private lastRefill: number;

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds, which sets the largest burst. Must be positive.
   * @param refillPerSecond Tokens added per second. Should be positive, since zero never refills and a negative rate drains the bucket.
   * @param now Clock in ms, Date.now by default. Lets you inject a fake clock in tests.
   * @throws RangeError if capacity is zero or negative.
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
   * A false result leaves the tokens untouched.
   * A count above capacity always fails.
   * @param count Tokens to take, 1 by default. Should be positive, since a negative count adds tokens past capacity.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // ms to seconds. A clock that steps back gives a negative value and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
