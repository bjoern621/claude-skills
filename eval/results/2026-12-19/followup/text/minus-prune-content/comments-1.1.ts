/**
 * Rate limiter that holds up to `capacity` tokens and refills them continuously at `refillPerSecond`.
 * The bucket starts full.
 */
export class TokenBucket {
  private tokens: number; // May be fractional. Partial tokens accrue between calls.
  private lastRefill: number; // Milliseconds, as returned by now()

  /**
   * @param capacity - Maximum number of tokens. Must be positive.
   * @param refillPerSecond - Tokens added per second. Should not be negative, since a negative rate drains the bucket.
   * @param now - Clock in milliseconds. Defaults to `Date.now`. Tests may pass a fake clock.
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
   * A `count` above `capacity` never succeeds.
   * `count` must not be negative, since a negative count adds tokens beyond `capacity`.
   * @returns true if the tokens were taken, false otherwise. A false result leaves the bucket unchanged.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Negative when the system clock moves backwards. The bucket then loses tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
