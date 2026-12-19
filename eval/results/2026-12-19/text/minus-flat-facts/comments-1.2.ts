/**
 * Limits how often an operation runs.
 * Each operation takes tokens from a bucket that refills at a fixed rate, up to `capacity` tokens.
 * The bucket starts full: a burst of `capacity` tokens passes at once.
 */
export class TokenBucket {
  private tokens: number; // Fractional, since refill adds part of a token between calls.
  private lastRefill: number; // Time of the last refill in ms, as `now()` reported it.

  /**
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Must not be negative. The constructor does not check it.
   * @param now Clock in ms. Defaults to `Date.now`. Must not run backwards, since a step back removes tokens.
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
   * Takes `count` tokens if the bucket holds enough of them.
   * Returns true if it took them, false otherwise.
   * A failed call takes nothing.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take. Defaults to 1. May be fractional. Must not be negative, since a negative count adds tokens past `capacity`. The method does not check it.
   */
  tryTake(count = 1): boolean {
    this.refill();
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // ms to seconds, the unit of refillPerSecond.
    // Tokens past capacity get dropped. A long idle period yields one full burst at most.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
