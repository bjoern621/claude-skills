/**
 * Rate-limits callers with the token bucket algorithm.
 * The bucket starts full and refills continuously at a fixed rate, up to its capacity.
 * Token counts are fractional between refills.
 */
export class TokenBucket {
  private tokens: number;
  private lastRefill: number; // Reading of `now()` in ms at the last refill.

  /**
   * Creates a full bucket.
   * @param capacity - Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond - Tokens added per second of elapsed time. Should be zero or positive. A negative rate drains the bucket.
   * @param now - Clock in milliseconds. Defaults to `Date.now`. A test can pass a fake clock to control refills.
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
   * Refills the bucket, then takes `count` tokens if it holds that many.
   * A failed call takes no tokens. A `count` above the capacity always fails.
   * `count` should be positive. A negative count adds tokens beyond the capacity until the next refill.
   * @param count - Tokens to take. Defaults to 1.
   * @returns True if the tokens were taken, false otherwise.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // A clock that steps backwards (such as `Date.now` after a system time change) gives a negative elapsed time.
    // The refill then removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
