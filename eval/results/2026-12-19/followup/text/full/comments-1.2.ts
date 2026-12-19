/**
 * Limits how often an action runs.
 * Each action takes tokens from a bucket that refills at a steady rate up to `capacity`.
 * The bucket starts full.
 * Refills happen on each call to `tryTake`. No timer runs.
 */
export class TokenBucket {
  private tokens: number; // Can hold a fraction, since a refill adds tokens in proportion to the elapsed time.
  private lastRefill: number; // ms, as returned by `now`.

  /**
   * @param capacity Most tokens that the bucket holds, which sets the largest burst. Must be positive.
   * @param refillPerSecond Tokens added per second. Should be zero or more: a negative rate drains the bucket and fails every take.
   * @param now Clock in ms, `Date.now` by default.
   *   Should never step backwards: a step back removes tokens.
   *   `Date.now` steps back when the system clock gets set back. Pass `() => performance.now()` for a monotonic clock.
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
   * A `count` above `capacity` always fails.
   * @param count Tokens to take, 1 by default. Should be positive: a negative count adds tokens beyond `capacity` until the next call.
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
    const elapsed = (t - this.lastRefill) / 1000; // s
    // Time spent full adds nothing. The cap discards it.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
