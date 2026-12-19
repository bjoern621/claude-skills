/**
 * Limits how often an operation runs by handing out tokens that refill at a steady rate.
 * The bucket starts full. A burst of up to `capacity` tokens passes at once.
 * The bucket refills on each take and holds no timer.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since a refill adds elapsed seconds times the rate.
  private lastRefill: number; // Milliseconds, read from `now`.

  /**
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Fractions are allowed. Must not be negative: a negative rate drains the bucket. Zero means the bucket never refills.
   * @param now Clock in milliseconds. Tests pass a fake clock to control the refill.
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
   * Takes `count` tokens if the bucket holds that many.
   * Returns true if the tokens were taken, false otherwise.
   * A refused take leaves the bucket unchanged.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take. Must not be negative: a negative count adds tokens past `capacity` until the next refill.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // A clock that steps back (Date.now after a system clock change) gives a negative elapsed time and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
