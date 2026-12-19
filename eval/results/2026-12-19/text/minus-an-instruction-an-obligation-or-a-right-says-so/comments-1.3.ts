/**
 * Limits how often an action runs.
 * Each action takes tokens from the bucket.
 * The bucket refills at a fixed rate and holds at most `capacity` tokens.
 * It starts full and allows a burst of up to `capacity` actions.
 *
 * Example: `new TokenBucket(10, 2)` allows a burst of 10 calls, then 2 calls per second.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since a refill adds elapsed seconds times the rate.
  private lastRefill: number; // Milliseconds, read from `now`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Fractional rates work. Unchecked: 0 never refills, a negative rate drains the bucket.
   * @param now Clock in milliseconds. Tests pass a fake clock here. A clock that steps backwards removes tokens, which `Date.now` does on a system clock change.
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
   * Takes `count` tokens if the bucket holds that many.
   * A refused call takes no tokens.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take. Defaults to 1. Unchecked: a negative count adds tokens.
   * @returns True if the tokens were taken, false otherwise.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  // Adds the tokens accrued since the last refill.
  // Runs on each take. The bucket needs no timer.
  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // Seconds.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
