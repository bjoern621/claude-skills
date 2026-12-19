/**
 * Rate limiter that holds up to `capacity` tokens and adds `refillPerSecond` tokens per second.
 * Each call to `tryTake` takes tokens or gets refused.
 * The bucket refills on each call to `tryTake`. No timer runs between calls.
 */
export class TokenBucket {
  private tokens: number; // Fractional, between 0 and capacity.
  private lastRefill: number; // Timestamp in ms from now().

  /**
   * Creates a full bucket.
   * @param capacity Maximum token count. Must be positive.
   * @param refillPerSecond Tokens added per second. Fractions allowed.
   *   Should not be negative. The constructor leaves it unchecked, and a negative rate drains the bucket.
   * @param now Clock returning milliseconds. Defaults to `Date.now`. Tests can pass a fake clock.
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
   * Refills the bucket for the time since the last call first.
   * @param count Tokens to take. Should be positive, since a negative count adds tokens past `capacity`.
   * @returns true if the tokens were taken, false otherwise.
   *   A refused call takes nothing. A `count` above `capacity` always returns false.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // In seconds. A clock that steps back (Date.now after a system clock change) makes this negative and lowers the token count.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
