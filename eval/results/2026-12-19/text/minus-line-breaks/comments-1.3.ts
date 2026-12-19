/**
 * Limits the rate of an action by holding up to `capacity` tokens.
 * Each action takes tokens. The bucket refills at a steady rate.
 * A full bucket allows a burst of up to `capacity` actions at once.
 */
export class TokenBucket {
  private tokens: number; // Fractional between refills, 0..capacity.
  private lastRefill: number; // Timestamp of the last refill in ms, from `now`.

  /**
   * @param capacity Most tokens that the bucket holds. The bucket starts full. Must be positive.
   * @param refillPerSecond Tokens added per second. May be fractional.
   *   Should not be negative, since a negative rate drains the bucket.
   * @param now Clock returning milliseconds. Defaults to `Date.now`.
   *   Pass a fake clock to control time in tests.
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
   * Takes `count` tokens if the bucket holds enough, after adding the tokens earned since the last call.
   * A refused take leaves the bucket untouched.
   * A `count` above `capacity` always fails.
   *
   * @param count Tokens to take. Defaults to 1.
   *   Must not be negative, since a negative count adds tokens past `capacity`.
   * @returns True if the tokens were taken, false otherwise.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  // Adds the tokens earned since the last refill, capped at `capacity`.
  private refill(): void {
    const t = this.now();
    // `now` returns ms. The rate counts per second.
    // A clock that steps back, such as `Date.now` after a system clock change,
    // gives a negative elapsed time and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
