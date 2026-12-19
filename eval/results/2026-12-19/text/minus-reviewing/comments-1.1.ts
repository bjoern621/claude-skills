/**
 * Limits a rate of actions by handing out tokens that refill at a steady rate up to a fixed capacity.
 * The bucket starts full.
 * Tokens refill on each call to `tryTake`, in fractions, for the time passed since the last call.
 */
export class TokenBucket {
  private tokens: number; // Fractional. Between 0 and capacity.
  private lastRefill: number; // ms, read from `now`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Should be positive (unchecked): zero never refills.
   * @param now Clock in milliseconds. Defaults to `Date.now`. A test can pass a fake clock.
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
   * A failed call takes nothing. A `count` above capacity always fails.
   * `count` must not be negative (unchecked): a negative count adds tokens past capacity.
   * @param count Tokens to take. Defaults to 1.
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
    // A clock that moves backwards gives a negative elapsed time and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    // Keeps fractions. Rounding down would drop a partial token on every call.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
