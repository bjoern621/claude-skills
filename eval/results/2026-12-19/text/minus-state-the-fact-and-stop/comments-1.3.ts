/**
 * Limits the rate of events: each event takes tokens from a bucket that refills at a steady rate.
 * The bucket starts full. After idle time, a burst of up to `capacity` tokens passes at once.
 * Not shared across processes. Each instance keeps its own count in memory.
 */
export class TokenBucket {
  private tokens: number; // Fractional. Partial tokens carry over between calls.
  private lastRefill: number; // Timestamp from `now()`, in ms.

  /**
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Should not be negative, since a negative rate drains the bucket and every `tryTake` fails.
   * @param now Clock in ms. Defaults to `Date.now`. Tests may pass a fake clock.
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
   * Takes `count` tokens if the bucket holds that many.
   * A failed call takes nothing. A `count` above `capacity` always fails.
   * `count` should not be negative, since a negative count adds tokens past `capacity` until the next call.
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
    // ms to seconds. A clock that steps back, such as `Date.now` under an NTP correction, gives a negative value and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
