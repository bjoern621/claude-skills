/**
 * Limits the rate of an operation with the token bucket algorithm.
 * The bucket starts full and refills continuously at `refillPerSecond` tokens per second, up to `capacity`.
 * Each operation takes tokens. `tryTake` refuses an operation that finds too few tokens.
 */
export class TokenBucket {
  private tokens: number; // Fractional. Partial refills between calls add up.
  private lastRefill: number; // Clock reading in ms at the last refill.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. May be fractional. Should not be negative, since a negative rate drains the bucket.
   * @param now Clock in milliseconds, `Date.now` by default. A fake clock lets tests control time.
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
   * Returns true if it took the tokens, false otherwise.
   * A refused call takes no tokens.
   * A `count` above `capacity` always returns false.
   * @param count Tokens to take, 1 by default. Must not be negative: a negative count adds tokens past `capacity` until the next refill.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // A clock running backwards yields negative elapsed time, which removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
