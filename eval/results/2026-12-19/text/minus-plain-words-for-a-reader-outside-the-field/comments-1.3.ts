/**
 * Rate-limits operations by handing out tokens that refill at a steady rate.
 * The bucket starts full and holds at most `capacity` tokens.
 */
export class TokenBucket {
  private tokens: number;
  private lastRefill: number;

  /**
   * Creates a full bucket.
   * @param capacity - Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond - Tokens added per second. Should not be negative, since a negative rate drains the bucket.
   * @param now - Clock in milliseconds. Defaults to `Date.now`. Should not step backwards, since a backward step removes tokens.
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
   * Adds the tokens refilled since the last call, then takes `count` tokens if the bucket holds that many.
   * A failed call takes no tokens.
   * A `count` above `capacity` always fails.
   * @param count - Tokens to take. Defaults to 1. Must not be negative, since a negative count adds tokens past `capacity`.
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
    const elapsed = (t - this.lastRefill) / 1000; // ms to s
    // Keeps fractional tokens. A rate below one token per call still adds up across calls.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
