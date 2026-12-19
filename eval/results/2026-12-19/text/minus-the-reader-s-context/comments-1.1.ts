/**
 * Limits how often an operation runs.
 * Each operation takes tokens from a bucket that refills over time.
 * The bucket starts full and holds at most `capacity` tokens, which allows a burst of that size.
 * It refills continuously at `refillPerSecond`, in fractions of a token between calls.
 */
export class TokenBucket {
  private tokens: number; // May hold a fraction of a token.
  private lastRefill: number; // Reading of `now` at the last refill, in ms.

  /**
   * @param capacity Maximum number of tokens in the bucket. Must be positive.
   * @param refillPerSecond Tokens added per second. With 0, the bucket never refills.
   *   Should not be negative: a negative rate drains the bucket.
   * @param now Clock in milliseconds. Defaults to `Date.now`. Tests can pass a fake clock.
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
   * Takes `count` tokens if the bucket holds that many. Returns at once.
   * Returns true if it took them, false otherwise. A failed call takes no tokens.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take. Defaults to 1. May hold a fraction.
   *   Should be positive. A count of 0 always succeeds. A negative count adds tokens.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // A clock that steps back, such as `Date.now` after a system clock change,
    // makes `elapsed` negative and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    // Tokens stay fractional. Rounding down would lose the partial token on every call,
    // and frequent calls at a slow rate would never refill the bucket.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
