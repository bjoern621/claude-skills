/**
 * Limits how often an operation runs, using a token bucket.
 * The bucket holds up to `capacity` tokens and starts full.
 * A burst of up to `capacity` operations passes at once.
 * After it, operations pass at `refillPerSecond`.
 * The bucket refills on each call to {@link TokenBucket.tryTake} and runs no timer.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since a refill adds tokens for every elapsed millisecond.
  private lastRefill: number; // Reading of `now` at the last refill, in milliseconds.

  /**
   * Creates a full bucket.
   * @param capacity - Maximum number of tokens. Must be positive.
   * @param refillPerSecond - Tokens added per second.
   *   Should be zero or positive: a negative rate drains the bucket until every call fails.
   * @param now - Clock in milliseconds, to let tests control time. Defaults to `Date.now`.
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
   * Takes `count` tokens if the bucket holds that many.
   * Returns true if it took them, false otherwise.
   * A failed call takes no tokens.
   * A `count` above `capacity` always fails.
   * `count` should be positive: a negative one adds tokens and can push the bucket over `capacity`.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // `Date.now` follows the system clock, which can step backwards.
    // A negative `elapsed` then removes tokens, which come back at the normal refill rate.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
