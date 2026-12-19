/**
 * Rate limiter that grants up to `capacity` tokens at once and adds `refillPerSecond` tokens each second.
 * The bucket starts full.
 * Tokens refill continuously and may hold a fraction, so a take succeeds once the whole count has accumulated.
 */
export class TokenBucket {
  private tokens: number;
  private lastRefill: number; // Timestamp in ms, from `now`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. 0 means that the bucket never refills.
   * @param now Clock in milliseconds. Tests can pass a fake clock to control refills.
   * @throws RangeError if `capacity` is 0 or less.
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
   * Takes nothing on failure, so a caller can retry later with the same count.
   * `count` should be positive: a negative count adds tokens beyond `capacity`.
   * A count above `capacity` never succeeds.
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
    const elapsed = (t - this.lastRefill) / 1000; // Seconds
    // Tokens stay fractional, so calls closer together than one token's interval still add up.
    // A clock that steps back (Date.now on a system time change) gives a negative elapsed and removes tokens.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
