/**
 * Limits how often an action can run, allowing bursts up to `capacity` actions.
 * The bucket starts full and refills continuously at `refillPerSecond` tokens per second.
 * It holds at most `capacity` tokens.
 * An action that finds too few tokens fails at once. It never waits for a refill.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since a refill adds elapsed seconds times the rate.
  private lastRefill: number; // Time of the last refill in ms, as read from `now`.

  /**
   * @param capacity Most tokens that the bucket holds, which sets the largest burst. Must be positive.
   * @param refillPerSecond Tokens added per second. Should be zero or more: a negative rate drains the bucket below zero.
   * @param now Clock in milliseconds, for tests to replace. Should never step back: a step back removes tokens.
   *   `Date.now` steps back whenever the system clock gets set back.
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
   * A failed call leaves the tokens unchanged.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take. Should be positive: a negative count adds tokens past `capacity` until the next refill.
   * @returns true if the tokens were taken, false otherwise.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  /** Adds the tokens earned since the last refill, up to `capacity`. */
  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // `now` counts ms, the rate counts per second.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
