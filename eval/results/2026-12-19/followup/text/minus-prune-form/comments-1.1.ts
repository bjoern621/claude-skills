/**
 * Limits how often an action runs, with the token bucket algorithm.
 * The bucket starts full and refills at a fixed rate, up to its capacity.
 * A burst can take up to `capacity` tokens at once.
 * Refilling runs inside `tryTake()`. No timer runs between calls.
 */
export class TokenBucket {
  private tokens: number; // Fractional. A slow rate adds up to a whole token across several calls.
  private lastRefill: number; // ms, as returned by `now()`.

  /**
   * Creates a full bucket.
   * @param capacity Maximum number of tokens and largest burst. Must be positive.
   * @param refillPerSecond Tokens added per second.
   *   Should be zero or positive, because a negative rate drains the bucket on every call.
   * @param now Clock in milliseconds. Defaults to `Date.now`. Tests may pass a fake clock.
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
   * Refills the bucket, then takes `count` tokens if it holds that many.
   * A refused call takes no tokens.
   * A `count` above the capacity always fails.
   * @param count Tokens to take. Defaults to 1.
   *   Should be positive, because a negative count adds tokens past the capacity.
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
    // Seconds, to match `refillPerSecond`.
    // `Date.now` steps back when the system clock changes. A negative interval then removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
