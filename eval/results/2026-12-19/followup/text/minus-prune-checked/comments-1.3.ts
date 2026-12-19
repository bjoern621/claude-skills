/**
 * Limits the rate of an action with a token bucket.
 * The bucket starts full and refills at a steady rate up to its capacity.
 * Each action takes tokens, and `tryTake` refuses an action once too few remain.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since a refill adds part of a token between calls.
  private lastRefill: number; // Time of the last refill, in ms from `now`.

  /**
   * Creates a full bucket.
   * @param capacity - Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond - Tokens added per second. Must not be negative: a negative rate drains the bucket and refuses every take from then on.
   * @param now - Clock in milliseconds. Should be monotonic, such as `performance.now`: with `Date.now`, a clock set back removes tokens, down to below zero. Tests can pass a fake clock.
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
   * A refused call takes no tokens.
   * A `count` above the capacity always fails.
   * @param count - Tokens to take. Must not be negative: a negative count adds tokens above the capacity.
   * @returns true if the tokens were taken, false otherwise.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  // Adds the tokens earned since the last call, in place of a timer.
  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // Seconds.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
