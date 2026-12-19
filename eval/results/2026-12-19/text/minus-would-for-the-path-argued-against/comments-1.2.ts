/**
 * Rate-limits operations with a token bucket.
 * The bucket starts full and refills continuously at `refillPerSecond`, up to `capacity`.
 * Not safe to share across workers: each instance keeps its own count.
 */
export class TokenBucket {
  private tokens: number; // Can hold a fraction between refills.
  private lastRefill: number; // Reading of `now` at the last refill, in ms.

  /**
   * Creates a full bucket.
   * @param capacity Maximum tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Should not be negative, since a negative rate drains the bucket.
   * @param now Clock returning milliseconds. Tests can pass a fake clock.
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
   * Takes `count` tokens if the bucket holds that many after refilling.
   * Returns true if it took them, false otherwise.
   * A failed call takes nothing. A `count` above `capacity` always fails.
   * @param count Tokens to take. Should not be negative, since a negative count adds tokens past `capacity`.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  /** Adds the tokens earned since the last refill, capped at `capacity`. */
  private refill(): void {
    const t = this.now();
    // Seconds. Goes negative if the clock steps backwards (Date.now follows system time changes).
    // The bucket then loses tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
