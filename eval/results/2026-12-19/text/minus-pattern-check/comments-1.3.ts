/**
 * Limits how often an operation runs: allows bursts of up to `capacity` operations and refills at a steady rate.
 * The bucket starts full.
 * Tokens refill on each call to {@link TokenBucket.tryTake}, from the time elapsed since the previous call.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since a refill adds elapsed time times the rate.
  private lastRefill: number; // ms, from now().

  /**
   * @param capacity Most tokens that the bucket holds, which sets the largest burst. Must be positive.
   * @param refillPerSecond Tokens added per second. Should not be negative: a negative rate drains the bucket below zero and every later take fails.
   * @param now Clock in milliseconds. Defaults to `Date.now`. Tests can pass a fake clock.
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
   * Takes `count` tokens if the bucket holds that many.
   * Returns true if it took them, false otherwise.
   * A failed call takes nothing, and a `count` above `capacity` always fails.
   * `count` should be positive: a negative count adds tokens past `capacity` until the next refill.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // now() returns ms. The rate counts per second.
    // A clock that steps back, such as Date.now after a system clock change, makes elapsed negative and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
