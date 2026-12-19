/**
 * TokenBucket limits how often an operation runs.
 * The bucket starts full and refills continuously at a fixed rate, up to its capacity.
 * Each operation takes tokens through tryTake() and gets skipped or delayed when none are left.
 */
export class TokenBucket {
  private tokens: number; // Fractional, so a slow refill rate still adds up between calls.
  private lastRefill: number;

  /**
   * @param capacity Maximum number of tokens, and so the largest burst that tryTake() can serve. Must be positive.
   * @param refillPerSecond Tokens added per second. Should not be negative, since a negative rate drains the bucket.
   * @param now Clock in milliseconds, Date.now by default.
   *   Should not go backwards, since a step back subtracts tokens.
   *   Date.now steps back when the system clock gets set back. Pass performance.now to avoid that.
   * @throws {RangeError} If capacity is zero or negative.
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
   * A count above capacity never succeeds.
   * `count` should be positive, since a negative count pushes the bucket past its capacity.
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
    const elapsed = (t - this.lastRefill) / 1000; // now() counts milliseconds, the rate counts seconds.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
