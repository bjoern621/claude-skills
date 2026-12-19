/**
 * Rate limiter holding up to `capacity` tokens, refilled continuously at `refillPerSecond`.
 * The bucket starts full.
 * Token counts may be fractional between refills.
 */
export class TokenBucket {
  private tokens: number; // 0..capacity, fractional
  private lastRefill: number; // ms, from now()

  /**
   * @param capacity Most tokens that the bucket holds, which caps a burst. Must be positive.
   * @param refillPerSecond Tokens added per second. 0 lets the bucket drain for good.
   * @param now Clock in ms. Defaults to Date.now. Tests can pass a fake clock.
   * @throws RangeError if capacity is 0 or less.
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
   * Takes `count` tokens if the bucket holds that many, and none otherwise.
   * A count above capacity never succeeds.
   * `count` should be positive, since a negative count adds tokens past capacity.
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
    // A clock that steps back makes elapsed negative and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    // Capped, so idle time never saves up a burst above capacity.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
