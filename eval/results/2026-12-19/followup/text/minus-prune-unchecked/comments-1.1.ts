/**
 * Rate limiter that holds up to `capacity` tokens and refills them at a steady rate.
 * Tokens refill continuously and may be fractional.
 * The bucket starts full.
 *
 * Example: `new TokenBucket(10, 2).tryTake()` allows bursts of 10 calls and 2 calls per second after that.
 */
export class TokenBucket {
  private tokens: number; // Fractional between refills, 0..capacity.
  private lastRefill: number; // ms, as returned by `now`.

  /**
   * Creates a full bucket.
   *
   * @param capacity Maximum number of tokens, and the largest burst that `tryTake` can grant. Must be positive.
   * @param refillPerSecond Tokens added per second. Should be positive: zero never refills and a negative rate drains the bucket.
   * @param now Clock in milliseconds. Must not run backwards, since a backward step removes tokens.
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
   * Returns true if the tokens were taken, false otherwise.
   * A failed call takes no tokens.
   * A `count` above `capacity` always fails.
   *
   * @param count Tokens to take. Should be positive: a negative count adds tokens past `capacity`.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  // Refills from the time elapsed since the last call.
  // The bucket runs no timer and stays idle between calls.
  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // s. Negative if the clock stepped back (Date.now follows the system clock).
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
