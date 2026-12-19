/**
 * Rate-limits an action with a token bucket.
 * The bucket starts full and holds at most `capacity` tokens.
 * It refills continuously at `refillPerSecond` tokens per second.
 * Each call to `tryTake` spends tokens if enough of them remain.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since a refill adds elapsed seconds times the rate.
  private lastRefill: number; // Timestamp in ms, read from `now`.

  /**
   * Creates a full bucket.
   * @param capacity Maximum number of tokens. Must be positive.
   * @param refillPerSecond Tokens added per second. Should be non-negative: a negative rate drains the bucket.
   * @param now Clock in milliseconds. Tests can pass a fake clock to control refills.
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
   * Takes `count` tokens if the bucket holds at least that many.
   * A failed call takes no tokens.
   * `count` may be fractional and must not be negative: a negative count adds tokens.
   * @returns true if the tokens were taken, false otherwise.
   */
  tryTake(count = 1): boolean {
    // Refills lazily on each call. An idle bucket runs no timer.
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds since the last refill. A clock that moves backwards gives a negative value and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
