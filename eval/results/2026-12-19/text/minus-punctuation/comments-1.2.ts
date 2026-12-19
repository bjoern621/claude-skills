/**
 * Limits the rate of an operation with the token bucket algorithm.
 * The bucket holds up to `capacity` tokens and refills them continuously at `refillPerSecond`.
 * It starts full: a burst of `capacity` operations passes at once.
 */
export class TokenBucket {
  private tokens: number; // Fractional. Each refill adds the share of a token earned since the last one.
  private lastRefill: number; // Milliseconds, on the clock that `now` returns.

  /**
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Must not be negative (unchecked: a negative rate drains the bucket).
   * @param now Clock in milliseconds. Tests pass a fake clock to control the refill.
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
   * Takes `count` tokens if the bucket holds enough after refilling.
   * Returns true if it took them, false otherwise.
   * A refused call takes no tokens.
   * A `count` above `capacity` always returns false.
   * `count` must not be negative (unchecked: a negative count adds tokens above `capacity`).
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // A clock that steps backwards (Date.now after a system clock change) makes `elapsed` negative.
    // The bucket then loses tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
