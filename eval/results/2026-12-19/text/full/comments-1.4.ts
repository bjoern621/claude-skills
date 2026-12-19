/**
 * Limits the rate of an action by taking tokens from a bucket that refills at a fixed rate.
 * The bucket starts full and holds at most `capacity` tokens.
 * A burst of up to `capacity` actions passes at once. After it, actions pass at `refillPerSecond`.
 * Can be called from one thread only; it holds no lock.
 */
export class TokenBucket {
  private tokens: number; // Fractional: tokens accrue in parts between calls.
  private lastRefill: number; // Reading of `now` at the last refill, in ms.

  /**
   * @param capacity - Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond - Tokens added per second, fractions included. Must not be negative, since a negative rate drains the bucket.
   * @param now - Clock in milliseconds. Defaults to `Date.now`.
   *   Should never step backwards, since a backward step removes tokens.
   *   `Date.now` follows changes to the system clock. Pass `() => performance.now()` for a clock that stays monotonic.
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
   * Takes `count` tokens if the bucket holds that many, after adding the tokens accrued since the last call.
   * Returns true if it took them, false otherwise. A false result leaves the tokens untouched.
   * A `count` above `capacity` always fails.
   * @param count - Tokens to take. Should be positive, since a negative count adds tokens beyond `capacity` until the next call.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // ms to seconds, to match refillPerSecond
    // No rounding: rounded down, a slow rate called often would never add a token.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
