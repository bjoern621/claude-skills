/**
 * Limits how often an action can run.
 * Each action takes tokens from the bucket.
 * Tokens refill continuously at a fixed rate, up to the capacity.
 */
export class TokenBucket {
  private tokens: number; // Fractional between refills.
  private lastRefill: number; // ms, from `now()`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Fractions allowed.
   *   Should not be negative, since a negative rate drains the bucket.
   * @param now Clock in milliseconds. Tests may pass a fake clock.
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
   * Returns true if the tokens were taken, false otherwise.
   * A failed call takes no tokens.
   * A `count` above the capacity always fails.
   * @param count Tokens to take. Must not be negative.
   *   A negative count raises the balance above the capacity.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  // Adds the tokens earned since the last call.
  // The balance updates on each take, with no timer between takes.
  private refill(): void {
    const t = this.now();
    // A clock that steps back (`Date.now` after a system clock change)
    // gives a negative elapsed time and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    // Fractional tokens carry partial refills from one call to the next.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
