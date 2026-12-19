/**
 * Rate-limits callers with tokens that refill at a steady rate up to a fixed capacity.
 * The bucket starts full.
 */
export class TokenBucket {
  private tokens: number; // 0..capacity. Fractional between whole refills.
  private lastRefill: number; // ms, as read from `now`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds, which caps a burst. Must be positive.
   * @param refillPerSecond Tokens added per second. May be fractional. Should not be negative, since a negative rate drains the bucket over time.
   * @param now Clock in ms. Defaults to `Date.now`. A test can pass a fake clock.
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
   * Takes `count` tokens if the bucket holds that many after refilling.
   * Returns true if it took them, false otherwise.
   * A failed call takes nothing.
   * A `count` above `capacity` always fails.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Negative when the clock steps back, which removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    // Tokens past capacity are lost. A bucket left idle allows a burst of `capacity` at most.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
