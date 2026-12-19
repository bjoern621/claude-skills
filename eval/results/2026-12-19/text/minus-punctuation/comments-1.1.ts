/**
 * Limits a rate of events with the token bucket algorithm.
 * Bursts of up to `capacity` tokens pass at once.
 * Spent tokens come back at a steady rate.
 * The bucket starts full.
 * It refills on each call to `tryTake`. No timer runs.
 * Between calls, the token count may hold a fraction.
 */
export class TokenBucket {
  private tokens: number;
  private lastRefill: number; // Timestamp in ms from `now`.

  /**
   * @param capacity - Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond - Tokens added per second, up to `capacity`. Must not be negative: the constructor accepts a negative rate, which drains the bucket over time.
   * @param now - Clock in milliseconds. Defaults to `Date.now`. Lets tests pass a fake clock.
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
   * Removes `count` tokens if the bucket holds that many.
   * A failed take removes nothing.
   * A `count` above `capacity` always fails.
   * @param count - Tokens to remove. Must not be negative: a negative count adds tokens past `capacity`.
   * @returns true if the tokens were removed, false otherwise.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds. A clock that steps backward, as `Date.now` can after a system time change, makes this negative and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
