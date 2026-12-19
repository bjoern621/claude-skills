/**
 * Rate-limits actions by spending tokens from a bucket.
 * The bucket starts full and refills at `refillPerSecond` tokens per second, up to `capacity`.
 * Example: `new TokenBucket(10, 2).tryTake()` returns true for the first 10 calls of a burst, then for about 2 calls per second.
 */
export class TokenBucket {
  private tokens: number; // May hold a fraction of a token between calls.
  private lastRefill: number; // Clock reading of the last refill, in ms.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Should not be negative, since a negative rate drains the bucket below zero.
   * @param now Clock in milliseconds. Tests can pass a fake clock. It should never step back, since a step back removes tokens.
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
   * A refused call takes no tokens.
   * @param count Tokens to take. Should be positive, since the method does not check it and a negative count adds tokens past `capacity`.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  // Refills on each call from the time elapsed. No timer runs.
  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // The clock counts ms. The rate counts per second.
    // Caps a burst after a long idle at `capacity` tokens.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
