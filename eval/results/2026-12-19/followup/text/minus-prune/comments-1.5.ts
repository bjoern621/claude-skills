/**
 * Rate limiter that holds up to `capacity` tokens and refills them continuously at `refillPerSecond`.
 * A new bucket starts full.
 *
 * @example
 * const bucket = new TokenBucket(10, 2);
 * bucket.tryTake(); // true until the 10 starting tokens run out, then once every half second
 */
export class TokenBucket {
  private tokens: number; // Can hold a fraction between whole tokens, never above capacity.
  private lastRefill: number; // Milliseconds, as returned by `now`.

  /**
   * @param capacity - Maximum tokens held. Must be positive.
   * @param refillPerSecond - Tokens added per second. Should be positive, since a bucket refilling at zero never recovers once empty.
   * @param now - Clock in milliseconds. Should not run backwards: a step back removes tokens.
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
   * A failed call takes nothing.
   * A `count` above `capacity` always fails.
   *
   * @param count - Tokens to take. Must not be negative, since a negative count adds tokens past `capacity`.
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
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    // Advances even when the bucket is full, so time spent full earns no tokens later.
    this.lastRefill = t;
  }
}
