/**
 * Limits the rate of events by handing out tokens that refill at a fixed rate.
 * The bucket starts full and holds at most `capacity` tokens, which sets the largest burst.
 * Refill runs continuously, so the token count can hold a fraction.
 */
export class TokenBucket {
  private tokens: number; // May hold a fraction between refills.
  private lastRefill: number; // Timestamp from `now()`, in ms.

  /**
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Should be positive: zero never refills, a negative rate drains the bucket.
   * @param now Clock in milliseconds. Defaults to `Date.now`. Pass a fake clock to test without waiting.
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
   * Refills from the time elapsed since the last call first.
   * On failure, the bucket keeps all its tokens.
   * A `count` above `capacity` always fails.
   * `count` must not be negative, since a negative count adds tokens past the capacity.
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
    // Seconds. A clock that steps back, such as `Date.now` after a system clock change, gives a negative value and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
