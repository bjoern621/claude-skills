/**
 * Limits the rate of an operation with the token bucket algorithm.
 * The bucket starts full and regains tokens continuously at `refillPerSecond`, up to `capacity`.
 * Each operation takes one or more tokens and fails while too few remain.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since a refill credits partial seconds.
  private lastRefill: number; // Reading of `now` at the last refill, in ms.

  /**
   * @param capacity Most tokens that the bucket holds, which caps a burst. Must be positive.
   * @param refillPerSecond Tokens regained per second.
   *   Should be positive, since a rate of zero or less leaves a drained bucket empty for good.
   * @param now Clock in ms. Tests can pass a fake clock.
   *   Should never step back, since a step back removes tokens.
   *   `Date.now` steps back when the system clock gets adjusted. `performance.now` never does.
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
   * Takes `count` tokens if the bucket holds that many, after crediting the time passed since the last call.
   * Returns true if it took the tokens, false otherwise.
   * A failed call takes no tokens.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take.
   *   Should be positive, since a negative count adds tokens beyond `capacity` until the next refill.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // Seconds since the last refill.
    // The cap keeps a long idle period from allowing a burst larger than capacity.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
