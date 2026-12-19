/**
 * Rate limiter that grants up to `capacity` operations in a burst and `refillPerSecond` operations per second after that.
 * The bucket starts full and refills continuously, so it can hold a fractional number of tokens.
 */
export class TokenBucket {
  private tokens: number; // Fractional, 0..capacity
  private lastRefill: number; // Timestamp from `now()` in milliseconds

  /**
   * @param capacity Most tokens that the bucket holds, which caps the burst size. Must be positive.
   * @param refillPerSecond Tokens added per second. Should not be negative: a negative rate drains the bucket.
   * @param now Clock in milliseconds. Should never run backwards (see `refill()`). Tests can pass a fake clock.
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
   * Returns true if it took them, false otherwise. A failed call leaves the tokens in the bucket.
   * A `count` above `capacity` always fails.
   * `count` should be positive: a negative one adds tokens past `capacity`.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds since the last refill. Negative if the clock went back (`Date.now` follows the system clock), which removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
