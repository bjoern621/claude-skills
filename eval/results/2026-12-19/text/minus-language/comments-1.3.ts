/**
 * Limits the rate of an operation with a token bucket.
 * Each call takes tokens from the bucket.
 * Tokens refill at a fixed rate, up to the capacity.
 * The bucket refills lazily on each call to tryTake(), from the time elapsed since the last refill.
 */
export class TokenBucket {
  private tokens: number; // Fractional between refills, at most `capacity`.
  private lastRefill: number; // Time of the last refill in ms, read from `now()`.

  /**
   * Creates a full bucket.
   * @param capacity Maximum number of tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Must not be negative. Zero never refills.
   * @param now Clock in ms. Defaults to `Date.now`. A test can pass a fake clock.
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
   * Takes `count` tokens if the bucket holds enough.
   * A failed call takes nothing.
   * A `count` above the capacity always fails.
   * @param count Tokens to take. Must not be negative. The method leaves it unchecked: a negative count adds tokens past the capacity.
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
    // A clock that steps back, as Date.now can, gives a negative elapsed time and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    // Tokens stay fractional. A rate below one token between calls still adds up across calls.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
