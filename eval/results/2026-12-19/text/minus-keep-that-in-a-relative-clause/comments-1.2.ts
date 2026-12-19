/**
 * Limits the rate of an operation by handing out tokens.
 * The bucket starts full, holds up to `capacity` tokens and refills continuously at `refillPerSecond`.
 * Short bursts up to `capacity` pass at once. Sustained use settles at the refill rate.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since refill adds a share of a token for each elapsed millisecond.
  private lastRefill: number; // Milliseconds, as returned by `now`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. May be fractional.
   * @param now Clock in milliseconds. Tests can pass a fake clock to control refills.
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
   * Returns true if the tokens were taken, false otherwise.
   * A failed call takes no tokens.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take. Should be positive, since a negative count adds tokens past `capacity`.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // A clock that steps backwards gives a negative elapsed time and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000; // Seconds.
    // The cap drops the refill of idle time beyond a full bucket.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
