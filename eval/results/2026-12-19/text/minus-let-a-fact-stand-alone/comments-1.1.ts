/**
 * Limits the rate of an action by handing out tokens that refill at a steady rate.
 * The bucket starts full and holds at most `capacity` tokens.
 * Tokens refill continuously, so fractions of a token build up between calls.
 * Refilling happens on each call to `tryTake`. The bucket runs no timer.
 */
export class TokenBucket {
  private tokens: number; // May be fractional.
  private lastRefill: number; // Clock time of the last refill, in ms.

  /**
   * Creates a full bucket.
   * @param capacity Maximum number of tokens, which also caps a burst. Must be positive.
   * @param refillPerSecond Tokens added per second. With 0, the bucket never refills.
   *   Should not be negative: a negative rate drains the bucket.
   * @param now Clock in ms, called on each `tryTake`. Defaults to `Date.now`.
   *   Should not step back: a backwards step removes tokens.
   *   `Date.now` follows the wall clock and steps back on a clock change.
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
   * Returns true if it took them, false otherwise.
   * A false result leaves the tokens untouched.
   * A `count` above `capacity` always returns false.
   * `count` should not be negative: a negative count adds tokens, past `capacity` until the next call.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // Seconds. Negative if the clock stepped back.
    // The cap keeps an idle bucket from saving up more than one full burst.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
