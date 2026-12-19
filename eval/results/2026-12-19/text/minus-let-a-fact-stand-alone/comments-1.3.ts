/**
 * TokenBucket limits how often an operation runs: each call takes tokens, and the bucket refills at a steady rate up to its capacity.
 * The bucket starts full, so a burst of up to `capacity` tokens passes at once.
 * Refill happens lazily on each call, from the time elapsed since the last one.
 */
export class TokenBucket {
  // May hold a fraction of a token, since refill adds elapsed seconds times the rate.
  private tokens: number;
  // Milliseconds, as returned by `now`.
  private lastRefill: number;

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Should be positive: zero never refills, and a negative rate drains the bucket. The constructor leaves it unchecked.
   * @param now Clock in milliseconds. Defaults to `Date.now`. Tests can pass a fake clock.
   * @throws RangeError if `capacity` is zero or negative.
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
   * Returns true if it took them, false otherwise.
   * A false result leaves the bucket unchanged apart from the refill.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take. Defaults to 1. Must not be negative: a negative count adds tokens past `capacity` until the next refill caps them.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds. Negative when the clock moves backward, which removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
