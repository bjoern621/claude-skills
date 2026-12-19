/**
 * A token-bucket rate limiter.
 *
 * The bucket holds up to `capacity` tokens and starts full. Tokens are
 * replenished continuously at `refillPerSecond`, and each operation consumes
 * one or more tokens via {@link TokenBucket.tryTake}. This allows bursts of up
 * to `capacity` operations while limiting the long-run average rate to
 * `refillPerSecond`.
 *
 * Refilling is lazy: no timers are used, and the token count is brought up to
 * date only when the bucket is accessed.
 */
export class TokenBucket {
  // Fractional by design: partial tokens accrue between calls, so this is not
  // necessarily an integer.
  private tokens: number;
  // Timestamp in milliseconds, from the injected clock, of the last refill.
  private lastRefill: number;

  /**
   * Creates a bucket that starts full.
   *
   * @param capacity - Maximum number of tokens the bucket can hold. This is
   *   also the largest burst it allows. Must be positive.
   * @param refillPerSecond - Number of tokens added per second of elapsed time.
   * @param now - Clock returning the current time in milliseconds. Defaults to
   *   `Date.now`. Inject a fake clock to get deterministic tests.
   * @throws {RangeError} If `capacity` is not positive.
   */
  constructor(
    private readonly capacity: number,
    private readonly refillPerSecond: number,
    private readonly now: () => number = Date.now,
  ) {
    // Only capacity is validated. A negative refillPerSecond would make the
    // bucket drain over time, and a zero value means it never refills.
    if (capacity <= 0) throw new RangeError("capacity must be positive");
    this.tokens = capacity;
    this.lastRefill = now();
  }

  /**
   * Attempts to consume `count` tokens.
   *
   * The bucket is refilled for the elapsed time first. If enough tokens are
   * available they are removed and `true` is returned. Otherwise nothing is
   * consumed and `false` is returned. The call never blocks or waits.
   *
   * @param count - Number of tokens to take. Defaults to 1. A request larger
   *   than `capacity` can never succeed.
   * @returns `true` if the tokens were taken, `false` if the bucket did not
   *   hold enough.
   */
  tryTake(count = 1): boolean {
    this.refill();
    // All-or-nothing: a failed request does not partially drain the bucket.
    // Note that count is not validated, so a negative value would add tokens
    // (even above capacity).
    if (count > this.tokens) return false;
    this.tokens -= count;
    return true;
  }

  // Adds tokens for the time elapsed since the last refill, capped at
  // capacity. lastRefill is advanced on every call. Fractional tokens are kept
  // in this.tokens, so no accrued time is lost between frequent calls.
  // Caveat: if the clock goes backwards (Date.now is not monotonic), elapsed is
  // negative and tokens are removed, possibly dropping below zero. Inject a
  // monotonic clock (e.g. performance.now) if that matters.
  private refill(): void {
    const t = this.now();
    const elapsed = (t - this.lastRefill) / 1000; // ms -> seconds
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
