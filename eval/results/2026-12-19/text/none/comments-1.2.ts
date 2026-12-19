/**
 * A token-bucket rate limiter.
 *
 * The bucket holds up to `capacity` tokens and starts full. Tokens are
 * replenished continuously at `refillPerSecond`, and callers consume them
 * with {@link TokenBucket.tryTake}. Refilling is computed lazily on each
 * call rather than on a timer, so an idle bucket costs nothing.
 */
export class TokenBucket {
  // Fractional on purpose: refill adds `elapsed * rate`, which is rarely a
  // whole number, and rounding would lose or invent capacity over time.
  private tokens: number;
  // Timestamp (in the units returned by `now`, i.e. milliseconds) of the
  // last refill calculation.
  private lastRefill: number;

  /**
   * Creates a bucket that starts full.
   *
   * @param capacity - Maximum number of tokens the bucket can hold. Must be positive.
   * @param refillPerSecond - Tokens added per second of elapsed time.
   * @param now - Clock returning the current time in milliseconds. Defaults to
   *   `Date.now`; inject a fake clock in tests.
   * @throws {RangeError} If `capacity` is not positive.
   */
  constructor(
    private readonly capacity: number,
    private readonly refillPerSecond: number,
    private readonly now: () => number = Date.now,
  ) {
    // Note: `refillPerSecond` is not validated. Zero gives a bucket that never
    // refills; a negative value would drain it over time.
    if (capacity <= 0) throw new RangeError("capacity must be positive");
    this.tokens = capacity;
    this.lastRefill = now();
  }

  /**
   * Attempts to consume `count` tokens.
   *
   * Either all requested tokens are taken or none are; a failed attempt
   * leaves the bucket unchanged apart from the refill.
   *
   * @param count - Number of tokens to take. Defaults to 1. A request larger
   *   than `capacity` can never succeed.
   * @returns `true` if the tokens were taken, `false` if not enough were available.
   */
  tryTake(count = 1): boolean {
    this.refill();
    // `count` is not validated: a negative value would pass this check and
    // add tokens, potentially pushing the bucket above `capacity`.
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  // Credits tokens for the time elapsed since the last refill, capped at
  // `capacity`. Advancing `lastRefill` to `t` every call means each interval
  // is counted exactly once.
  private refill(): void {
    const t = this.now();
    // `now` is in milliseconds; convert to seconds to match `refillPerSecond`.
    // If the clock goes backwards (e.g. a wall-clock adjustment with Date.now),
    // `elapsed` is negative and tokens are removed; a monotonic clock such as
    // `performance.now` avoids this.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
