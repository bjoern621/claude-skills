/**
 * Limits the rate of an operation with a token bucket.
 * The bucket starts full and refills continuously at `refillPerSecond` up to `capacity`.
 * `capacity` sets the largest burst.
 * Token counts stay fractional between takes.
 */
export class TokenBucket {
  private tokens: number;
  private lastRefill: number; // Timestamp from `now()` in ms.

  /**
   * @param capacity - Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond - Tokens added per second. Must not be negative.
   *   The constructor leaves it unchecked. A negative rate drains the bucket on every call.
   * @param now - Clock in ms. Defaults to `Date.now`. Pass a fake clock to test without waiting.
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
   * A refusal takes no tokens.
   * A `count` above `capacity` always returns false.
   * `count` must be positive.
   * The method leaves it unchecked. A negative `count` adds tokens past `capacity`.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // A clock that steps back (Date.now after an NTP correction) gives a negative elapsed time.
    // The bucket then loses tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
