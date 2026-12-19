/**
 * Limits how often an action can run: the bucket holds up to `capacity` tokens
 * and refills them continuously at `refillPerSecond`.
 * Each action takes one or more tokens.
 * A new bucket starts full, which allows a burst of `capacity` actions at once.
 */
export class TokenBucket {
  // Fractional between whole tokens, since refill adds elapsed time times rate.
  private tokens: number;
  // Reading of `now()` in ms at the last refill.
  private lastRefill: number;

  /**
   * @param capacity Most tokens that the bucket holds, and the amount that it starts with. Must be positive.
   * @param refillPerSecond Tokens added per second. May be fractional. Must not be negative (unchecked).
   * @param now Clock in ms. Defaults to `Date.now`. Tests can pass a fake clock to control refills.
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
   * Returns true if it took them, false otherwise.
   * A failed call leaves the tokens untouched, so it never takes part of `count`.
   * A `count` above `capacity` always fails.
   * `count` must not be negative: a negative count adds tokens past `capacity`.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds since the last refill.
    // `Date.now` can jump backwards (system clock change). A negative value removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
