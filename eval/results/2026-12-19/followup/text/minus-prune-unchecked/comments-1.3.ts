/**
 * Limits the rate of an operation with a token bucket.
 * The bucket starts full and holds at most `capacity` tokens.
 * Tokens refill on each call to {@link TokenBucket.tryTake}. No timer runs between calls.
 */
export class TokenBucket {
  private tokens: number; // Fractional between whole refills.
  private lastRefill: number; // ms, read from `now`.

  /**
   * @param capacity Maximum number of tokens. Must be positive.
   * @param refillPerSecond Tokens added per second. Should not be negative, since a negative rate drains the bucket.
   * @param now Clock in milliseconds, `Date.now` by default.
   *   Should not run backwards: a backward step removes tokens.
   *   A test can pass a fake clock to control refills.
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
   * Takes `count` tokens if the bucket holds that many, and nothing otherwise.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take, 1 by default.
   *   Must not be negative, since a negative count pushes the bucket past `capacity`.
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
    const elapsed = (t - this.lastRefill) / 1000;
    // Tokens beyond capacity are discarded. An idle bucket refills to full and stops there.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
