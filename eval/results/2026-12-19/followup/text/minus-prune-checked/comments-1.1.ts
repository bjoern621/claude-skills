/**
 * Limits how often an action runs: each action takes tokens, and the bucket refills them at a steady rate up to `capacity`.
 * The bucket starts full, so a burst of up to `capacity` tokens passes at once.
 * No timer runs. The bucket refills on each call to tryTake().
 */
export class TokenBucket {
  private tokens: number; // May hold a fraction of a token.
  private lastRefill: number; // Milliseconds, read from now().

  /**
   * Creates a full bucket.
   * @param capacity - Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond - Tokens added per second. Must not be negative: the constructor accepts a negative rate, which drains the bucket.
   * @param now - Clock in milliseconds, `Date.now` by default. Must never go backwards: a step back removes tokens. Tests can pass a fake clock.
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
   * Takes `count` tokens if the bucket holds that many, after refilling it.
   * A count above `capacity` always fails.
   * @param count - Tokens to take, 1 by default. Must not be negative: a negative count adds tokens past `capacity`.
   * @returns true if the tokens were taken, false otherwise. On false, the bucket keeps its tokens.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  /** Adds the tokens earned since the last refill, up to `capacity`. */
  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // now() returns milliseconds, the rate counts per second.
    // Fractions carry over, so a slow rate adds up across calls.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
