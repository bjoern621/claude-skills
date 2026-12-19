/**
 * Grants events at a sustained rate of `refillPerSecond` tokens per second, with bursts up to `capacity` tokens (token bucket algorithm).
 * Each event takes tokens with `tryTake()`.
 * The bucket starts full. A burst of `capacity` tokens passes right after creation.
 */
export class TokenBucket {
  private tokens: number; // Fractional. A partial token carries over to the next call.
  private lastRefill: number; // Timestamp of the last refill, in ms from `now()`.

  /**
   * Creates a full bucket.
   * @param capacity Maximum token count. Must be positive.
   * @param refillPerSecond Tokens gained per second. Should be zero or more, since a negative rate drains the bucket below zero. The constructor does not check it.
   * @param now Clock in milliseconds, `Date.now` by default. Tests can pass a fake clock.
   *   `Date.now` follows the system clock. Setting that clock back removes the tokens of the span that it jumped.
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
   * Refills the bucket first for the time since the last call.
   * Returns true if the tokens were taken, false otherwise. A false result takes no tokens.
   * A `count` above `capacity` always returns false.
   * @param count Tokens to take, 1 by default. Can be fractional. Should be zero or more, since a negative count adds tokens beyond `capacity`.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // Seconds
    // Capped at capacity. An idle bucket banks no more than one full burst.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
