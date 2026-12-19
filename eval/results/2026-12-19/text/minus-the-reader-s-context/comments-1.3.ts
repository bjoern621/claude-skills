/**
 * Rate limiter that holds up to `capacity` tokens and refills them continuously.
 * The bucket starts full.
 * Tokens accrue in fractions between calls, so a caller may wait for part of a token to build up.
 */
export class TokenBucket {
  private tokens: number; // Fractional. Stays at or below capacity while every count taken is non-negative.
  private lastRefill: number; // Milliseconds, as returned by now().

  /**
   * Creates a full bucket.
   * @param capacity Maximum number of tokens the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second of elapsed time. Should be non-negative: a negative rate drains the bucket.
   * @param now Clock in milliseconds. Tests can pass a fake clock.
   * @throws RangeError if capacity is zero or less.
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
   * Refills the bucket for the time since the last call, then takes `count` tokens if it holds that many.
   * Returns true if it took them, false otherwise.
   * A failed call takes no tokens.
   * A count above the capacity always fails.
   * @param count Tokens to take. Must not be negative: a negative count adds tokens and can push the bucket above its capacity.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds. Date.now() can step back with a system clock change.
    // A negative elapsed time then removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
