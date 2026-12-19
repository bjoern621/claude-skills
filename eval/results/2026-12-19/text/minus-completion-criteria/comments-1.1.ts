/**
 * Limits how often an action may run, by the token bucket algorithm.
 * The bucket holds up to `capacity` tokens and refills continuously at `refillPerSecond`.
 * It starts full: a burst of up to `capacity` passes at once, then the refill rate sets the pace.
 * Example: `new TokenBucket(10, 2)` allows 10 calls at once, then 2 calls per second.
 */
export class TokenBucket {
  private tokens: number; // Fractional between whole refills, 0..capacity.
  private lastRefill: number; // ms, in the time base of `now`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Must not be negative, since a negative rate drains the bucket (unchecked).
   * @param now Clock in milliseconds. Tests can pass a fake clock to control time.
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
   * Returns true if the tokens were taken, false otherwise.
   * A refused call takes no tokens.
   * A `count` above `capacity` always returns false.
   * `count` must not be negative, since a negative count adds tokens (unchecked).
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Negative when the clock goes backwards (Date.now follows system clock changes), which removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
