/**
 * Limits how often a caller acts by handing out tokens from a bucket that refills over time.
 * The bucket starts full, refills at a steady rate and holds at most `capacity` tokens.
 * A full bucket allows a burst of `capacity` takes.
 */
export class TokenBucket {
  private tokens: number; // Fractional. Never above `capacity`.
  private lastRefill: number; // ms, from `now`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second, fractions allowed. Zero stops the refill.
   *   Must not be negative: a negative rate drains the bucket over time.
   * @param now Clock in milliseconds, `Date.now` by default. A test can pass a fake clock.
   *   Should never step back: a step back removes tokens and can leave the bucket below zero.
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
   * Refills the bucket for the time since the last call before it checks.
   * A refused take leaves the tokens untouched.
   * A `count` above `capacity` never succeeds.
   * @param count Tokens to take, 1 by default.
   *   Must be positive: a negative count adds tokens past `capacity`.
   * @returns true if it took the tokens, false otherwise.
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
    // Tokens stay fractional. The refill from part of a second carries over to the next call.
    // Time spent at `capacity` adds nothing.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
