/**
 * Limits the rate of an action by spending tokens from a bucket.
 * The bucket starts full and refills continuously up to its capacity.
 * A burst can take up to `capacity` tokens at once.
 */
export class TokenBucket {
  private tokens: number; // Fractional: each refill adds tokens in proportion to the elapsed time.
  private lastRefill: number; // Milliseconds, as returned by `now`.

  /**
   * Creates a full bucket.
   * @param capacity - Maximum number of tokens that the bucket holds. Must be positive.
   * @param refillPerSecond - Tokens added per second. Should be zero or more, since a negative rate drains the bucket below zero.
   * @param now - Clock in milliseconds, `Date.now` by default. Must not run backwards, since a backwards step removes tokens.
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
   * Takes `count` tokens if the bucket holds that many after refilling.
   * Returns true if it took them, false otherwise.
   * A failed call takes nothing, so a large request never succeeds in parts.
   * `count` should be zero or more, since a negative count adds tokens past `capacity`.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // Seconds
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
