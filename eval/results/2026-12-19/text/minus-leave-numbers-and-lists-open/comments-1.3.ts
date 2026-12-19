/**
 * Limits the rate of an action with a token bucket.
 * Each action takes tokens from the bucket.
 * Tokens refill continuously at a fixed rate, up to the capacity.
 * The bucket starts full. A burst of `capacity` tokens passes at once.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since a refill adds elapsed seconds times the rate.
  private lastRefill: number; // ms, from `now()`.

  /**
   * @param capacity Maximum number of tokens. Must be positive.
   * @param refillPerSecond Tokens added per second.
   *   Should be zero or positive: a negative rate drains the bucket below zero.
   * @param now Clock in milliseconds. Tests can pass a fake clock.
   *   A clock that moves backwards removes tokens on the next refill.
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
   * Returns true if it took them, false otherwise.
   * A refused call takes no tokens.
   * A `count` above `capacity` always returns false.
   * `count` should be zero or positive: a negative count adds tokens above `capacity` until the next refill.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  // Refills on each take. No timer runs between takes.
  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000;
    // Tokens past capacity get dropped while the bucket sits full.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
