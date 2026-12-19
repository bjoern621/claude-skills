/**
 * Limits how often an action runs: each action takes tokens, and the bucket refills at a fixed rate up to its capacity.
 * The bucket starts full, so a burst of up to `capacity` tokens passes at once.
 *
 * @param capacity Most tokens that the bucket holds. Must be positive.
 * @param refillPerSecond Tokens added per second. Should be positive: zero or a negative rate drains the bucket for good, and the constructor does not check it.
 * @param now Clock in milliseconds. Defaults to `Date.now`. Tests may pass a fake clock.
 * @throws RangeError if `capacity` is zero or negative.
 */
export class TokenBucket {
  private tokens: number; // May hold a fraction, since refill adds tokens for partial seconds.
  private lastRefill: number; // Timestamp in ms from `now()` of the last refill.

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
   * A failed call takes nothing.
   * A `count` above `capacity` always fails.
   *
   * @param count Tokens to take. Defaults to 1. Must not be negative: a negative count adds tokens, and the method does not check it.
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
    // Seconds since the last refill. A clock that steps back yields a negative value and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
