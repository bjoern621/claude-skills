export class TokenBucket {
  private tokens: number; // 0..capacity. Fractional between whole refills.
  private lastRefill: number; // Reading of `now()` in ms at the last refill.

  /**
   * Creates a bucket that starts full.
   * @param capacity Maximum number of tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Should be non-negative, since a negative rate drains the bucket.
   * @param now Clock returning milliseconds. Defaults to `Date.now`. Tests may pass a fake clock.
   * @throws {RangeError} If `capacity` is zero or less.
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
   * Refills the bucket for the time elapsed since the last call, then takes `count` tokens if the bucket holds that many.
   * A refused call takes nothing.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take. Should be non-negative, since a negative count adds tokens past `capacity`.
   * @returns True if the tokens were taken, false otherwise.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds. A clock that steps backwards gives a negative value and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    // The cap keeps an idle bucket from saving up a burst larger than `capacity`.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
