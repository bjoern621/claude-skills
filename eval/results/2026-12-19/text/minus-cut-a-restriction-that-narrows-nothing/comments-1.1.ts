/**
 * Limits how often an action runs.
 * Each action takes tokens from a bucket that refills at a steady rate up to its capacity.
 * A burst up to the capacity passes at once. After it, the refill rate sets the pace.
 */
export class TokenBucket {
  private tokens: number; // Fractional: a refill adds tokens for partial seconds.
  private lastRefill: number; // Time of the last refill in ms, read from `now`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Caps a burst as well. Must be positive.
   * @param refillPerSecond Tokens added per second, fractions allowed.
   *   Should not be negative: a negative rate drains the bucket.
   * @param now Clock in ms, replaceable in tests.
   *   Should not run backwards: a step back removes tokens.
   *   `Date.now` steps back when the system clock gets set back.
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
   * Takes `count` tokens if the bucket holds that many, after refilling it for the time since the last call.
   * A `count` above the capacity never succeeds.
   * @param count Tokens to take.
   *   Should not be negative: a negative count adds tokens, past the capacity until the next refill.
   * @returns true if the tokens were taken, false otherwise. On false, the bucket keeps every token.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  // Refills on demand from the time since the last refill. No timer runs between calls.
  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
