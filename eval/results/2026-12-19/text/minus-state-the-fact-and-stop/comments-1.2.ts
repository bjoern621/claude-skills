/**
 * Rate-limits callers with the token bucket algorithm.
 * The bucket starts full and refills continuously at a fixed rate, up to its capacity.
 * Each call to `tryTake` refills first, so no timer runs between calls.
 */
export class TokenBucket {
  private tokens: number; // Fractional between refills: elapsed time times the rate rarely lands on a whole number.
  private lastRefill: number; // Milliseconds, as returned by `now`.

  /**
   * Creates a full bucket.
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Must not be negative: a negative rate drains the bucket.
   * @param now Clock in milliseconds. Lets a test advance time by hand.
   * @throws RangeError if `capacity` is zero or less. `refillPerSecond` goes unchecked.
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
   * Takes `count` tokens if the bucket holds that many after refilling.
   * A refused call takes no tokens. A partial take never happens.
   * `count` must not be negative. A negative count adds tokens past `capacity`.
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
    // Seconds. A clock stepping back (such as `Date.now` after an NTP correction) gives a negative value and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
