/**
 * Limits the rate of an action with the token bucket algorithm.
 * The bucket starts full and holds at most `capacity` tokens.
 * Each successful `tryTake()` spends tokens.
 * Tokens flow back at `refillPerSecond`.
 * A burst after an idle period can spend up to `capacity` tokens at once.
 */
export class TokenBucket {
  private tokens: number; // May hold a fraction of a token.
  private lastRefill: number; // Timestamp from now() of the last refill, in ms.

  /**
   * Creates a full bucket.
   * @param capacity - Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond - Tokens added per second. Should not be negative, since the constructor leaves it unchecked and a negative rate drains the bucket below zero.
   * @param now - Clock in milliseconds. Tests can pass a fake clock. A clock that steps backward removes tokens.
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
   * A failed call takes nothing.
   * A `count` above `capacity` always fails.
   * `count` should be positive, since a negative one adds tokens.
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
    const elapsed = (t - this.lastRefill) / 1000; // now() counts ms. The rate counts per second.
    // Fractions carry over, so a slow rate still adds up across frequent calls.
    // Tokens above capacity get dropped: an idle bucket saves up one full burst at most.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
