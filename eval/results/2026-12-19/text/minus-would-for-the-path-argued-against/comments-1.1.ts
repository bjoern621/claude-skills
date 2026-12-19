/**
 * Limits how often an action runs.
 * Each call takes tokens from a bucket that refills at a steady rate up to its capacity.
 * The bucket starts full. A burst of up to `capacity` tokens passes at once.
 */
export class TokenBucket {
  private tokens: number; // Fractional between whole refills, capped at capacity.
  private lastRefill: number; // Time of the last refill, in ms as returned by now().

  /**
   * Creates a full bucket.
   * @param capacity Most tokens the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Must not be negative: a negative rate drains the bucket.
   * @param now Clock in ms. Must not go backwards: a step back removes tokens.
   *   `Date.now` follows the system clock and can step back. Tests may pass a fake clock.
   * @throws RangeError if capacity is zero or negative.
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
   * A failed call takes nothing. A count above capacity always fails.
   * @param count Tokens to take. Must not be negative: a negative count adds tokens past the capacity.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // ms to seconds
    // Time spent full adds nothing. The cap drops tokens beyond capacity.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
