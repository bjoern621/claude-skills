/**
 * Limits how often an action runs.
 * Each action takes tokens from the bucket.
 * Tokens refill at a fixed rate up to the capacity.
 */
export class TokenBucket {
  private tokens: number; // Fractional. Partial refills add up across calls.
  private lastRefill: number; // ms, from now().

  /**
   * Creates a bucket that starts full.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. May be fractional. Zero turns refilling off.
   *   Should not be negative: a negative rate drains the bucket.
   * @param now Clock in milliseconds. Tests can pass a fake clock.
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
   * Returns true if it took them, false otherwise.
   * A failed call takes no tokens.
   * A `count` above the capacity always fails.
   * @param count Must not be negative: a negative count adds tokens past the capacity.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds. A clock that steps back, such as Date.now after a system time change,
    // makes this negative and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
