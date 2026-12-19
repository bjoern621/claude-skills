/**
 * Limits the rate of actions by spending tokens from a bucket.
 * The bucket starts full and refills at a steady rate up to its capacity.
 * A full bucket allows a burst of `capacity` tokens at once.
 */
export class TokenBucket {
  private tokens: number; // Fractional between refills.
  private lastRefill: number; // Milliseconds, as returned by `now()`.

  /**
   * @param capacity Most tokens that the bucket holds. Also the largest count that one call can take.
   * @param refillPerSecond Tokens added per second. Goes unchecked: zero stops refills, a negative rate drains the bucket.
   * @param now Clock in milliseconds. Defaults to `Date.now`. Tests pass a fake clock.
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
   * Takes `count` tokens if the bucket holds them.
   * Returns true after taking them, false otherwise. A false result takes nothing.
   * A count above `capacity` always returns false.
   * `count` goes unchecked: a negative count adds tokens past `capacity` until the next call caps them.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // A clock that steps back, such as Date.now after a system clock change, gives a negative elapsed time and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
