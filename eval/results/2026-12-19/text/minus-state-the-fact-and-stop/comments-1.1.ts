/**
 * Rate limiter using the token bucket algorithm (https://en.wikipedia.org/wiki/Token_bucket).
 * The bucket starts full and refills continuously at `refillPerSecond`, up to `capacity`.
 */
export class TokenBucket {
  private tokens: number; // May hold a fraction between refills.
  private lastRefill: number; // Reading of `now` in ms at the last refill.

  /**
   * Creates a full bucket.
   * @param capacity Largest number of tokens the bucket holds, which sets the largest burst. Must be positive.
   * @param refillPerSecond Tokens added per second. Not validated.
   * @param now Clock in milliseconds. Defaults to `Date.now`. Lets a test pass a fake clock.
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
   * Refills the bucket for the time elapsed, then takes `count` tokens if it holds that many.
   * Takes nothing otherwise.
   * A `count` above `capacity` always fails.
   * @param count Must be positive. A negative count adds tokens past `capacity`.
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
    // A clock that steps back gives a negative elapsed time and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
