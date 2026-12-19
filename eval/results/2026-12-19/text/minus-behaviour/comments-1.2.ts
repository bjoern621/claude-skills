/**
 * Rate-limits actions with a token bucket.
 * The bucket holds up to `capacity` tokens and gains `refillPerSecond` tokens per second until it is full.
 * Each action takes tokens. An action that finds too few tokens gets refused.
 * Refills happen on each call to `tryTake`, from the time elapsed since the last call. No timer runs.
 */
export class TokenBucket {
  // May hold a fraction of a token, since refills add tokens per elapsed millisecond.
  private tokens: number;
  // Milliseconds, read from `now`.
  private lastRefill: number;

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Should not be negative, since a negative rate drains the bucket on every call.
   * @param now Clock in milliseconds. Tests pass a fake clock to control refills.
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
   * Returns true if it took them, false otherwise.
   * A refused call leaves the bucket unchanged.
   * A `count` above `capacity` always returns false.
   * @param count Tokens to take. Must not be negative, since a negative count adds tokens beyond `capacity`.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Seconds. Negative when the clock steps back (Date.now on a system clock change).
    // Such a step removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
