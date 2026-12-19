/**
 * Limits how often an operation runs.
 * The bucket starts full with `capacity` tokens and refills continuously at `refillPerSecond`, up to `capacity`.
 * Each operation takes its tokens through {@link TokenBucket.tryTake}.
 */
export class TokenBucket {
  private tokens: number; // Fractional. Each refill adds the tokens of the elapsed time, a part of one included.
  private lastRefill: number; // Milliseconds, as read from `now`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Should not be negative: a negative rate drains the bucket until every `tryTake` fails.
   * @param now Clock in milliseconds. Defaults to `Date.now`. To test without waiting, pass a fake clock.
   * @throws {RangeError} If `capacity` is zero or negative.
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
   * Refills the bucket first, by the time elapsed since the last call.
   * On failure, the bucket keeps its tokens.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take. Defaults to 1. Should be positive: a negative count adds tokens past `capacity` until the next call caps them.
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
    // A clock that steps backwards gives a negative elapsed time and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    // Caps a long idle period at a full bucket.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
