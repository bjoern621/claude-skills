/**
 * Limits how often an operation runs.
 * The bucket holds up to `capacity` tokens and starts full.
 * It refills at `refillPerSecond`, computed on each call to `tryTake`.
 * Between calls the token count may hold a fraction.
 */
export class TokenBucket {
  private tokens: number;
  private lastRefill: number; // ms, as returned by `now()`

  /**
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Should not be negative, since a negative rate drains the bucket.
   * @param now Clock in milliseconds. Tests may pass a fake clock.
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
   * Takes `count` tokens if the bucket holds enough of them.
   * A request for more than `capacity` tokens always fails.
   * @param count Tokens to take. Must not be negative, since a negative count adds tokens past `capacity`.
   * @returns True if the tokens were taken, false otherwise. A failed call takes no tokens.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Date.now can step back (NTP sync, a manual change). A negative elapsed time then removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
