/**
 * Limits how often a caller can act, as a token bucket.
 * The bucket starts full and refills continuously, up to its capacity.
 * Each action takes one or more tokens.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since refill adds elapsed time times the rate.
  private lastRefill: number; // ms, as returned by `now`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Must not be negative.
   * @param now Current time in ms. Pass a fake clock to control time in tests.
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
   * Takes `count` tokens if the bucket holds that many.
   * A failed call takes none.
   * A `count` above the capacity never succeeds.
   * @param count Tokens to take. Must not be negative: a negative count adds tokens beyond the capacity.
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
    // A clock that steps back (`Date.now` after a system time change) gives a negative elapsed time.
    // The bucket then loses tokens and can drop below zero.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
