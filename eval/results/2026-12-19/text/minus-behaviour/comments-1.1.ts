export class TokenBucket {
  private tokens: number; // Fractional between whole refills.
  private lastRefill: number; // ms, from now().

  /**
   * Limits the rate of events to `refillPerSecond` on average, with bursts of up to `capacity`.
   * The bucket refills continuously over time.
   * A new bucket starts full.
   *
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second, fractions allowed.
   *   Should not be negative, since a negative rate drains the bucket until every take fails.
   * @param now Clock in milliseconds. Defaults to `Date.now`.
   *   Tests can pass a fake clock.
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
   * Takes `count` tokens if the bucket holds that many after refilling.
   * Takes nothing otherwise.
   * A `count` above `capacity` always fails.
   * `count` should not be negative, since a negative count adds tokens beyond `capacity`.
   *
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
    // Seconds. Negative if the clock went back, such as after a change to the system clock with Date.now.
    // The bucket then loses tokens until the clock catches up.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
