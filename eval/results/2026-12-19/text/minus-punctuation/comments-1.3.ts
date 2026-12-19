/**
 * Limits how often an action runs: each action takes tokens from a bucket that refills at a steady rate.
 * The bucket starts full and holds at most `capacity` tokens.
 * Tokens refill continuously and can hold fractional values.
 */
export class TokenBucket {
  private tokens: number;
  private lastRefill: number; // ms, as returned by `now()`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Should not be negative: a negative rate drains the bucket.
   * @param now Clock in milliseconds. Defaults to `Date.now`. A fake clock lets tests control time.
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
   * Takes `count` tokens if the bucket holds that many, after refilling it for the time passed.
   * @param count Tokens to take. Defaults to 1. Should not be negative: a negative count adds tokens.
   * @returns True if the tokens were taken, false otherwise.
   *   On false, the bucket keeps its tokens.
   *   A `count` above `capacity` always returns false.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // `Date.now` follows the system clock. A clock set back makes `elapsed` negative and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
