/**
 * Limits how often an action runs.
 * Each action takes tokens from a bucket that holds at most `capacity` tokens and refills at a steady rate.
 * The bucket starts full.
 */
export class TokenBucket {
  private tokens: number; // May hold a fraction, since a refill adds elapsed seconds times the rate.
  private lastRefill: number; // Timestamp from `now()`, in ms.

  /**
   * @param capacity Most tokens that the bucket holds, which sets the largest burst. Must be positive.
   * @param refillPerSecond Tokens added per second. Should not be negative: a negative rate drains the bucket.
   * @param now Clock returning milliseconds. Pass a fake clock to control time in a test.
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
   * Takes `count` tokens if the bucket holds that many after refilling.
   * Returns true if it took them, false otherwise.
   * A refused take removes no tokens.
   * A `count` above `capacity` always fails.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // ms to seconds, since the rate counts per second.
    // A clock that steps back, such as Date.now after a system clock change, makes this negative and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
