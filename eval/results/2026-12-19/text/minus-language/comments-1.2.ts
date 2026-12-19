/**
 * Rate-limits calls by handing out tokens from a bucket that refills at a steady rate.
 * A burst can take up to `capacity` tokens at once.
 */
export class TokenBucket {
  private tokens: number; // Fractional between whole-token refills.
  private lastRefill: number; // ms, as returned by `now`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second of elapsed time.
   *   Should be zero or more, since a negative rate drains the bucket.
   * @param now Clock in milliseconds. Tests can pass a fake clock.
   * @throws RangeError if `capacity` is zero or less.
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
   * Refills the bucket for the time since the last call, then takes `count` tokens if that many are available.
   * Returns true if the tokens were taken, false otherwise.
   * A refused call takes nothing.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take. Should be zero or more, since a negative count adds tokens past `capacity`.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // A clock that steps back makes `elapsed` negative and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
