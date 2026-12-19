/**
 * Rate limiter that holds up to `capacity` tokens and refills them at `refillPerSecond`.
 * The bucket starts full.
 * Each call to `tryTake` refills the bucket for the time passed since the last call. No timer runs.
 */
export class TokenBucket {
  private tokens: number; // Fractional between calls.
  private lastRefill: number; // Milliseconds, from `now`.

  /**
   * @param capacity Maximum number of tokens. Must be positive.
   * @param refillPerSecond Tokens added per second. Should not be negative: a negative rate drains the bucket below zero.
   * @param now Clock in milliseconds. Defaults to `Date.now`. A test may pass a fake clock.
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
   * Takes `count` tokens if the bucket holds that many. Takes none otherwise.
   * A request larger than `capacity` always fails.
   * `count` should be positive: a negative count adds tokens and can lift the bucket above `capacity` until the next refill.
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
    // Seconds. Turns negative when the clock moves back, as `Date.now` can after a system clock change.
    // The bucket then loses tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    // No rounding. Rounding would drop the partial refill of frequent calls.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
