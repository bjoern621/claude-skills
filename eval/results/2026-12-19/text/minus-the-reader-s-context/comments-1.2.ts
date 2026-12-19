/**
 * Limits how often an action runs.
 * The bucket starts full and refills continuously at `refillPerSecond`, up to `capacity`.
 * Each action takes tokens from it.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since refill adds tokens for partial seconds.
  private lastRefill: number; // ms, as returned by `now`.

  /**
   * @param capacity Maximum number of tokens. Must be positive.
   * @param refillPerSecond Tokens added per second of elapsed time.
   * @param now Clock in milliseconds. Must never decrease: a step back removes tokens. Defaults to `Date.now`.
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
   * @param count Tokens to take. Must not be negative: a negative count adds tokens past `capacity`.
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
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
