/**
 * Rate-limits callers with a token bucket.
 * The bucket starts full and refills continuously at `refillPerSecond`, up to `capacity`.
 * Not safe for use across workers: each instance keeps its own state in memory.
 */
export class TokenBucket {
  // Fractional between whole tokens, since refill adds elapsed time times the rate.
  private tokens: number;
  private lastRefill: number; // ms, in the time base of `now`.

  /**
   * @param capacity Maximum number of tokens. Must be positive.
   * @param refillPerSecond Tokens added per second.
   *   Should not be negative, since a negative rate drains the bucket below zero.
   * @param now Clock in milliseconds. Defaults to `Date.now`.
   *   Tests can pass a fake clock to control refills.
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
   * A failed call takes nothing.
   * A `count` above `capacity` always fails.
   * `count` should be positive: a negative count adds tokens past the refill rate.
   * @returns true if the tokens were taken, false otherwise.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  // Refills lazily from the time elapsed since the last call, so the bucket needs no timer.
  private refill(): void {
    const t = this.now();
    // Negative when the clock steps back (Date.now after a system clock change).
    // The bucket then loses tokens for that interval.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
