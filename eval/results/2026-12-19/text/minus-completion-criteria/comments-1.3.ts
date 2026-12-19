/**
 * Limits the rate of an operation by handing out tokens that refill at a steady rate.
 * The bucket starts full and holds at most `capacity` tokens, which sets the largest burst.
 * Tokens refill on each call from the time elapsed since the last one, without a timer.
 */
export class TokenBucket {
  // Fractional: partial tokens carry over between calls. Rounding would lose refill time.
  private tokens: number;
  // Reading of `now()` at the last refill, in milliseconds.
  private lastRefill: number;

  /**
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second.
   *   Should be zero or more: a negative rate drains the bucket below zero.
   * @param now Clock in milliseconds. Tests can pass a fake clock.
   *   Should never step back: a backward step removes tokens.
   *   `Date.now` steps back when the system clock gets adjusted.
   *   `performance.now` never does.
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
   * A failed call takes none. A `count` above `capacity` always fails.
   * @param count Tokens to take. Should be positive: a negative count adds tokens past `capacity`.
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
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
