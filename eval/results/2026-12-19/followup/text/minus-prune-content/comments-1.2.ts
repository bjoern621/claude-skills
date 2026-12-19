/**
 * Limits how often an action runs by spending tokens that refill at a steady rate.
 * The bucket starts full.
 * Tokens refill on each call to `tryTake`, so an idle bucket runs no timer.
 */
export class TokenBucket {
  private tokens: number; // May hold a fraction between whole takes.
  private lastRefill: number; // Clock reading in ms at the last refill.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Unchecked: zero stops refilling, a negative value drains the bucket.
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
   * Takes none otherwise.
   * @param count Tokens to take. Defaults to 1. Must not be negative, since a negative count adds tokens past `capacity`.
   * @returns true if the tokens were taken, false otherwise. A `count` above `capacity` always returns false.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds since the last refill.
    // Negative when the clock steps back (`Date.now` can), which removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    // Tokens past capacity get dropped. A long idle period allows one burst of `capacity` at most.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
