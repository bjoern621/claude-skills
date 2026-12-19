/**
 * Limits the rate of events: each event takes tokens from a bucket that refills at a fixed rate.
 * The bucket starts full and holds at most `capacity` tokens.
 * A burst of up to `capacity` tokens passes at once.
 */
export class TokenBucket {
  private tokens: number; // Fractional. Partial refills add up across calls.
  private lastRefill: number; // Reading of `now()` at the last refill, in ms.

  /**
   * Creates a full bucket.
   * @param capacity - Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond - Tokens added per second. Should not be negative, since a negative rate drains the bucket on every call. Zero turns refilling off.
   * @param now - Clock in milliseconds. Defaults to `Date.now`. Tests can pass a fake clock.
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
   * Refills the bucket for the time passed, then takes `count` tokens if it holds that many.
   * A refused call takes no tokens.
   * A `count` above `capacity` always fails.
   * @param count - Tokens to take, fractions included. Should not be negative, since a negative count adds tokens past `capacity`.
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
    // A clock that steps back, such as Date.now after a system clock change,
    // gives a negative elapsed time and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
