/**
 * Token bucket rate limiter.
 * The bucket starts full and refills continuously up to its capacity.
 * Refilling happens on each call to `tryTake`, without a timer.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since refilling adds elapsed time times the rate.
  private lastRefill: number; // Milliseconds, as returned by `now`.

  /**
   * @param capacity Maximum number of tokens. Must be positive.
   * @param refillPerSecond Tokens added per second. Must not be negative.
   *   The constructor does not check it. A negative rate drains the bucket.
   * @param now Clock in milliseconds. Pass a fake clock in tests.
   * @throws {RangeError} If `capacity` is zero or negative.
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
   * A failed call takes none.
   * A count above the capacity always fails.
   * `count` must not be negative. A negative count pushes the bucket above its capacity until the next refill.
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
    // Seconds. A clock stepping backwards makes this negative and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
