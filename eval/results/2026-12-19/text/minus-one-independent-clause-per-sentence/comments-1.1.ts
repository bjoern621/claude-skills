/**
 * Limits the rate of an action: allows bursts of up to `capacity` tokens and refills them continuously at `refillPerSecond`.
 * The bucket starts full.
 */
export class TokenBucket {
  private tokens: number; // Fractional between refills, at most `capacity`
  private lastRefill: number; // Timestamp of the last refill, in ms from `now`

  /**
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second, fractions allowed. Must not be negative. 0 turns refilling off.
   * @param now Clock in milliseconds, such as a fake clock in tests.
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
   * Refills the bucket, then takes `count` tokens if it holds that many.
   * A failed call takes no tokens.
   * A `count` above `capacity` always fails.
   * @param count Must not be negative. A negative count adds tokens past `capacity`.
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
    // A clock that steps backwards (Date.now after a system clock change) gives a negative elapsed time and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
