/**
 * Limits the rate of events with the token bucket algorithm.
 * The bucket starts full and refills continuously at `refillPerSecond`, up to `capacity`.
 */
export class TokenBucket {
  private tokens: number; // Fractional: each refill adds the share earned since the last one.
  private lastRefill: number; // ms, as returned by `now`.

  /**
   * @param capacity Maximum number of tokens. Must be positive.
   * @param refillPerSecond Tokens added per second. Must not be negative.
   *   The constructor leaves it unchecked. A negative rate drains the bucket.
   * @param now Clock in milliseconds. Tests can pass a fake clock.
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
   * Takes `count` tokens if the bucket holds that many after refilling.
   * A failed call takes no tokens. A `count` above `capacity` always fails.
   * @param count Tokens to take. Must not be negative, since a negative count adds tokens past `capacity`.
   * @returns true if the tokens were taken, false otherwise.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds. A clock that steps back, as Date.now can, gives a negative value and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
