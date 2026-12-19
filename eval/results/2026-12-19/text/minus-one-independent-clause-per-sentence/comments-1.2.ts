/**
 * Limits how often an action may run: allows bursts of up to `capacity` tokens
 * and refills `refillPerSecond` tokens per second.
 * Refills on each call to `tryTake`, without a timer.
 */
export class TokenBucket {
  private tokens: number; // Can hold a fraction between refills
  private lastRefill: number; // Timestamp from `now`, in ms

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Must not be negative: a negative rate drains the bucket.
   * @param now Clock in ms. Tests can pass a fake clock.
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
   * Takes `count` tokens if the bucket holds that many, and takes none otherwise.
   * A `count` above `capacity` always fails.
   * @param count Must not be negative. A negative count adds tokens.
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
    // A clock that steps back, as Date.now can, gives a negative elapsed time and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
