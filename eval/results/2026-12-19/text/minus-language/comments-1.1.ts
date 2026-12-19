/**
 * Limits the rate of an action by handing out tokens.
 * The bucket starts full and refills at `refillPerSecond` tokens per second, up to `capacity`.
 * Refills happen on each call to `tryTake`. No timer runs between calls.
 */
export class TokenBucket {
  private tokens: number; // Fractional. A partial refill carries over to the next call.
  private lastRefill: number; // ms, as returned by `now`.

  /**
   * @param capacity Most tokens that the bucket holds. Must be positive.
   * @param refillPerSecond Tokens added per second. Fractions allowed.
   *   Must not be negative, since a negative rate drains the bucket. The constructor leaves it unchecked.
   * @param now Clock in milliseconds. Tests pass a fake clock to control refills.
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
   * Takes `count` tokens if the bucket holds enough.
   * A refused call takes no tokens. A `count` above `capacity` always fails.
   * @param count Must not be negative, since a negative count adds tokens past `capacity`.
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
    // A clock that steps backwards (`Date.now` after a system clock change) gives a negative elapsed time.
    // The bucket then loses tokens and can drop below zero until the clock catches up.
    const elapsed = (t - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSecond);
    this.lastRefill = t;
  }
}
