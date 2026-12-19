/**
 * Limits an action to `refillPerSecond` calls on average, with bursts up to `capacity`.
 * The bucket starts full and refills continuously on each call to `tryTake`.
 */
export class TokenBucket {
  private tokens: number; // May hold a fraction, since refill adds elapsed seconds times the rate.
  private lastRefill: number; // Milliseconds, as returned by `now`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Should be zero or positive, since the constructor leaves it unchecked and a negative rate drains the bucket.
   * @param now Clock in milliseconds. Tests can pass a fake clock to control refills.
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
   * Refills the bucket for the time passed, then takes `count` tokens if enough are available.
   * Takes nothing on failure.
   * A `count` above `capacity` always fails.
   * `count` should be positive: a negative count adds tokens past `capacity`.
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
    // A clock that moves backwards, such as Date.now after a system clock change, gives a negative elapsed time and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
