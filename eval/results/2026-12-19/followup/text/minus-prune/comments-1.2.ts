/**
 * Limits how often callers can take tokens.
 * A full bucket allows a burst of up to `capacity` takes, then refills at `refillPerSecond`.
 * The bucket starts full.
 */
export class TokenBucket {
  private tokens: number; // Can be fractional, since refill adds by elapsed time.
  private lastRefill: number; // Clock reading in ms at the last refill.

  /**
   * @param capacity Most tokens the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Should be positive. Zero never refills, a negative rate drains the bucket.
   * @param now Clock in milliseconds, `Date.now` by default. Must not run backwards, since a negative interval removes tokens.
   * @throws {RangeError} If `capacity` is zero or less.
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
   * Refills for the time since the last call, then takes `count` tokens if the bucket holds that many.
   * A failed take leaves the refilled count untouched, so a request never consumes part of its tokens.
   * A `count` above `capacity` always fails.
   * `count` should be positive. A negative count adds tokens and can push the bucket above `capacity`.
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
    const elapsed = (t - this.lastRefill) / 1000;
    // The cap keeps idle time from banking more than one full burst.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
