/**
 * A token-bucket rate limiter.
 *
 * The bucket holds up to `capacity` tokens and starts full. Tokens are
 * replenished continuously at `refillPerSecond`, and callers consume them via
 * {@link TokenBucket.tryTake}. Refilling is lazy: it happens on each call
 * rather than on a timer, so an idle bucket costs nothing.
 *
 * The token count is fractional, since partial tokens accumulate between calls.
 */
export class TokenBucket {
  private tokens: number;
  private lastRefill: number;

  /**
   * Creates a bucket that starts full.
   *
   * @param capacity - Maximum number of tokens the bucket can hold. Must be positive.
   * @param refillPerSecond - Tokens added per second of elapsed time. This is not
   *   validated; a value of 0 or less means the bucket never refills.
   * @param now - Clock returning the current time in milliseconds. Defaults to
   *   `Date.now`; inject a fake clock in tests.
   * @throws {RangeError} If `capacity` is not positive.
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
   * Attempts to consume `count` tokens.
   *
   * The request is all-or-nothing: when there are too few tokens, none are
   * taken. A `count` larger than `capacity` can never succeed.
   *
   * @param count - Number of tokens to consume. Defaults to 1. This should be
   *   positive, because it is not validated.
   * @returns `true` if the tokens were consumed, `false` if the caller should
   *   be rate-limited.
   */
  tryTake(count = 1): boolean {
    this.refill();
    // A negative count passes this check and adds tokens, which can push the
    // bucket above capacity. Callers must pass a positive count.
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  private refill(): void {
    const t = this.now();
    // Convert milliseconds to seconds to match the per-second rate. If the
    // clock goes backwards (for example, Date.now after a system clock
    // change), elapsed is negative and tokens are removed. Use a monotonic
    // clock such as performance.now if that matters.
    const elapsed = (t - this.lastRefill) / 1000;
    // Cap at capacity so a long idle period cannot bank an unlimited burst.
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
