/**
 * Limits a rate by holding up to `capacity` tokens and refilling them continuously at `refillPerSecond`.
 * The bucket starts full.
 * Each successful {@link TokenBucket.tryTake} spends tokens.
 * Refill happens lazily on each call. No timer runs.
 */
export class TokenBucket {
  private tokens: number; // May hold a fraction, since refill adds tokens in proportion to elapsed time.
  private lastRefill: number; // ms, as reported by now().

  /**
   * @param capacity Most tokens the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Should be non-negative: a negative rate drains the bucket below zero.
   * @param now Clock in milliseconds. Defaults to `Date.now`. Tests can pass a fake clock to control refill.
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
   * Refills the bucket for the time since the last call, then takes `count` tokens if that many are available.
   * Takes nothing on failure.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take, 1 by default. Must be non-negative: a negative count adds tokens past `capacity` until the next refill.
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
    // A clock stepping backward (Date.now after a system clock change) makes elapsed negative and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
