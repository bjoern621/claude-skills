/**
 * Rate limiter that allows bursts up to `capacity` and refills at a steady rate.
 * The bucket starts full.
 * It refills continuously and can hold a fractional token count.
 */
export class TokenBucket {
  private tokens: number; // Fractional between whole takes. Never above `capacity`.
  private lastRefill: number; // ms, as returned by `now`.

  /**
   * @param capacity Maximum token count, which caps a burst. Must be positive.
   * @param refillPerSecond Tokens added per second. Must not be negative: the constructor leaves it unchecked, and a negative rate drains the bucket.
   * @param now Clock in milliseconds. Tests may pass a fake clock.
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
   * Takes `count` tokens if the bucket holds that many after refilling.
   * On failure, the bucket keeps all its tokens.
   * A `count` above `capacity` always fails.
   * @param count Tokens to take. Defaults to 1.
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
    // ms to seconds. A clock that steps back, as Date.now can, gives a negative value and removes tokens.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
