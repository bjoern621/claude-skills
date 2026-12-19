/**
 * Limits how often an operation runs.
 * Each call takes tokens from a bucket that refills at a steady rate up to `capacity`.
 * The bucket starts full.
 */
export class TokenBucket {
  private tokens: number; // Fractional between refills.
  private lastRefill: number; // ms, from `now`.

  /**
   * @param capacity Most tokens that the bucket holds, also the largest burst. Must be positive.
   * @param refillPerSecond Tokens added per second. May be fractional. The constructor leaves it unchecked: a negative rate drains the bucket.
   * @param now Clock in milliseconds. Defaults to `Date.now`. Tests pass a fake clock.
   * @throws {RangeError} If `capacity` is zero or less.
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
   * A failed call takes nothing.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take. Defaults to 1.
   * @returns True if the tokens were taken, false otherwise.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds. Negative if the clock jumps back, which removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    // Moves forward at the cap as well. Time spent full banks no tokens.
    this.lastRefill = t;
  }
}
