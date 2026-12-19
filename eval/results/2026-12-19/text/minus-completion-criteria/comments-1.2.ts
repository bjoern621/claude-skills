/**
 * Rate limiter that lets bursts up to `capacity` through and refills at a fixed rate.
 * The bucket starts full.
 * Each call to `tryTake` first adds the tokens earned since the last call, capped at `capacity`.
 */
export class TokenBucket {
  // Fractional: a refill adds partial tokens between whole ones.
  private tokens: number;
  // Timestamp from `now()`, in milliseconds.
  private lastRefill: number;

  /**
   * Creates a full bucket.
   * @param capacity Maximum tokens held. Must be positive.
   * @param refillPerSecond Tokens added per second. Must not be negative. 0 disables refilling.
   * @param now Clock in milliseconds.
   *   `Date.now` follows the system clock: a step backwards removes tokens.
   *   Pass `() => performance.now()` for a monotonic clock.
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
   * On false, the bucket keeps every token, so a partial take never happens.
   * A `count` above `capacity` always fails.
   * `count` must not be negative, since a negative count adds tokens past `capacity`.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    // Advances even when the bucket sits at capacity. Time spent full earns no tokens later.
    this.lastRefill = t;
  }
}
