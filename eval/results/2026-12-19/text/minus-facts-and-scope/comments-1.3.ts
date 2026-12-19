/**
 * Rate limiter that hands out tokens from a bucket of fixed size.
 * The bucket starts full and refills at a steady rate, up to its capacity.
 * Tokens accrue in fractions between calls.
 *
 * @example
 * const bucket = new TokenBucket(10, 2); // bursts of 10, then 2 per second
 * if (!bucket.tryTake()) rejectRequest();
 */
export class TokenBucket {
  private tokens: number; // Fractional between refills, never above capacity
  private lastRefill: number; // Timestamp in ms, as returned by `now`

  /**
   * Creates a full bucket.
   *
   * @param capacity - Most tokens that the bucket holds, which also bounds a burst. Must be positive.
   * @param refillPerSecond - Tokens added per second. Should be zero or positive, since a negative rate drains the bucket.
   * @param now - Clock in milliseconds. Tests pass a fake one to control refills.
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
   * Returns true if it took them, false otherwise.
   * A failed call takes nothing, so a caller can retry with a smaller count.
   * A `count` above the capacity always fails.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // `now` returns ms. The rate counts per second.
    // A clock that steps back (Date.now after a system clock change) makes elapsed negative and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
