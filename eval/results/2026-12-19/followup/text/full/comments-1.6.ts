/**
 * Limits a rate of work with the token bucket algorithm.
 * Each take spends tokens. Tokens refill continuously at a fixed rate, up to a capacity.
 * A new bucket starts full and lets a burst of `capacity` tokens through at once.
 */
export class TokenBucket {
  private tokens: number; // Fractional between whole tokens, since refill adds elapsed * rate.
  private lastRefill: number; // ms, read from now().

  /**
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Should not be negative: a negative rate drains the bucket.
   * @param now Clock in milliseconds. Tests can pass a fake clock.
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
   * Refills for the time since the last call first.
   * Returns true if it took the tokens, false otherwise. A refused call takes nothing.
   * A `count` above `capacity` never succeeds.
   * `count` must not be negative: a negative count adds tokens past `capacity` until the next refill.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds. Date.now follows the system clock: a clock set back makes this negative and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
