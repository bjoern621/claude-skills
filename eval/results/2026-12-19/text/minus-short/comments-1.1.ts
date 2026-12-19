/**
 * Limits how often an operation may run, with a token bucket.
 * The bucket starts full and refills continuously at `refillPerSecond`, up to `capacity`.
 * Refilling happens on each call to {@link TokenBucket.tryTake}. No timer runs.
 */
export class TokenBucket {
  private tokens: number; // Can hold a fraction of a token.
  private lastRefill: number; // Time of the last refill, in ms as read from `now`.

  /**
   * @param capacity Maximum number of tokens. Must be positive.
   * @param refillPerSecond Tokens added per second.
   *   Must not be negative, since a negative rate drains the bucket on every call.
   * @param now Clock in milliseconds. Tests can pass a fake clock.
   * @throws {RangeError} If `capacity` is zero or negative.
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
   * A failed call takes nothing.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take. Must not be negative.
   *   The method leaves it unchecked.
   *   A negative count raises the tokens above `capacity` until the next refill.
   * @returns True if the tokens were taken, false otherwise.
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
    // A clock that jumps back gives a negative value and removes tokens.
    // Date.now follows the wall clock and can jump back.
    const elapsed = (t - this.lastRefill) / 1000;
    // Keeps fractions of a token. Calls closer together than one token's refill time lose nothing.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
