/**
 * Limits the rate of an operation with a token bucket (https://en.wikipedia.org/wiki/Token_bucket).
 * The bucket starts full and refills continuously up to its capacity.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since refill adds part of a token between calls.
  private lastRefill: number; // Milliseconds, read from `now`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Zero turns refilling off. A negative rate drains the bucket, since the constructor leaves it unchecked.
   * @param now Clock in milliseconds. Tests can pass a fake clock.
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
   * Takes `count` tokens if the bucket holds that many, after refilling it for the time since the last call.
   * Takes nothing if the bucket holds fewer.
   * A `count` above the capacity always fails.
   * `count` should be positive: a negative one adds tokens past the capacity until the next refill.
   * Returns true if it took the tokens, false otherwise.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // A clock that steps back, such as Date.now after a system clock change, gives a negative value and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
