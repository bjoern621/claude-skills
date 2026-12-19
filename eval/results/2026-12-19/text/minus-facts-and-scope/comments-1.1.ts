/**
 * Limits how often an action runs: each action takes tokens from a bucket that refills at a fixed rate.
 * The bucket starts full and never holds more than its capacity.
 * Refill runs continuously, so the token count can be fractional.
 * Refill happens lazily on each `tryTake()` call. No timer runs in the background.
 */
export class TokenBucket {
  // Fractional between refills: refill adds elapsed seconds times the rate.
  private tokens: number;
  // Milliseconds, as returned by `now()`.
  private lastRefill: number;

  /**
   * Creates a full bucket.
   * @param capacity Maximum number of tokens. Must be positive.
   * @param refillPerSecond Tokens added per second.
   *   Should be positive: zero never refills the bucket, a negative rate drains it.
   * @param now Current time in milliseconds. Defaults to `Date.now`. Tests can pass a fake clock.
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
   * Takes `count` tokens if the bucket holds that many after refilling.
   * A failed call takes nothing.
   * A `count` above the capacity always fails.
   * `count` should not be negative: a negative count adds tokens past the capacity until the next refill.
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
    // Date.now can jump backward. A negative elapsed time removes tokens until the clock catches up.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
