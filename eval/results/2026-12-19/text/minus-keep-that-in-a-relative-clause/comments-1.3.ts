/**
 * Limits the rate of an action: each call takes tokens from a bucket that refills
 * at a steady rate up to its capacity.
 * The bucket starts full, which allows a burst of `capacity` tokens at once.
 * Not shared across processes: each instance keeps its own count in memory.
 */
export class TokenBucket {
  private tokens: number; // Fractional. Refill adds partial tokens between calls.
  private lastRefill: number; // Milliseconds, as returned by `now`.

  /**
   * Creates a full bucket.
   * @param capacity Maximum number of tokens the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. May be fractional: 0.5 adds one token every 2 seconds.
   *   Should not be negative, since the constructor leaves it unchecked and a negative rate drains the bucket.
   * @param now Clock in milliseconds. Defaults to `Date.now`. Pass a fake clock to control time in tests.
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
   * A refused call takes none: the bucket never hands out part of a request.
   * @param count Tokens to take. Defaults to 1. Should be positive, since a negative count adds tokens past `capacity`.
   *   A count above `capacity` always fails.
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
    // Tokens beyond capacity are dropped. Idle time never buys a burst larger than `capacity`.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
