/**
 * Limits the rate of an operation with the token bucket algorithm.
 * The bucket starts full and refills continuously at a fixed rate, up to its capacity.
 * A call to `tryTake` takes tokens or refuses at once, without waiting.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since a refill adds tokens in proportion to the elapsed time.
  private lastRefill: number; // Milliseconds, as returned by `now`.

  /**
   * Creates a full bucket.
   * @param capacity - Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond - Tokens added per second. Should not be negative, since a negative rate drains the bucket.
   * @param now - Clock in milliseconds. Defaults to `Date.now`. Pass a fake clock to control time in tests. Should never run backwards, since a step back removes tokens.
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
   * Refills the bucket for the time passed, then takes `count` tokens if it holds that many.
   * Returns true if the tokens were taken, false otherwise.
   * A refusal takes no tokens.
   * A `count` above `capacity` always fails.
   * @param count - Tokens to take. Defaults to 1. Must not be negative, since a negative count adds tokens past `capacity`.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // Seconds, to match `refillPerSecond`.
    // The cap keeps an idle bucket from saving up more than one full burst.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
