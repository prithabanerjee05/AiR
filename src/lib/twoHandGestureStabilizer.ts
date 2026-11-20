/**
 * Manages two-hand combined finger count stabilization,
 * operator stabilization, continuous multi-digit entry,
 * and deliberate reset (both fists) for repeated digits.
 */
export class TwoHandGestureStabilizer {
  private stableCount: number = -1;
  private consecutiveFrames: number = 0;
  private lastCommittedTime: number = -Infinity;
  private isAwaitingReset: boolean = false;
  private lastCommittedDigit: number = -1;
  private readonly requiredFrames: number;
  private readonly cooldownMs: number;

  constructor(requiredFrames = 12, cooldownMs = 800) {
    this.requiredFrames = requiredFrames;
    this.cooldownMs = cooldownMs;
  }

  /**
   * Update with combined finger count (0 to 10).
   * 0 = both fists closed.
   * 1..9 = valid digits.
   */
  public update(currentCount: number): {
    isStable: boolean;
    consecutiveFrames: number;
    shouldTriggerCommit: boolean;
    digitToCommit?: number;
  } {
    const now = performance.now();

    // Track consecutive stable frames
    if (currentCount === this.stableCount) {
      this.consecutiveFrames++;
    } else {
      this.stableCount = currentCount;
      this.consecutiveFrames = 1;
    }

    const isStable = this.consecutiveFrames >= this.requiredFrames;
    const cooldownPassed = now - this.lastCommittedTime > this.cooldownMs;

    // Both fists (0 fingers): serves as digit 0 IF not recently committed,
    // and also resets the repeated digit lock so the user can re-enter repeated digits!
    if (currentCount === 0) {
      let shouldTriggerCommit = false;
      if (isStable && cooldownPassed && (!this.isAwaitingReset || this.lastCommittedDigit !== 0)) {
        shouldTriggerCommit = true;
        this.lastCommittedTime = now;
        this.isAwaitingReset = true;
        this.lastCommittedDigit = 0;
      } else if (this.consecutiveFrames >= 6 && this.lastCommittedDigit !== 0) {
        // Deliberate reset gesture acknowledged
        this.isAwaitingReset = false;
      }

      return {
        isStable,
        consecutiveFrames: this.consecutiveFrames,
        shouldTriggerCommit,
        digitToCommit: shouldTriggerCommit ? 0 : undefined,
      };
    }

    // Digits 1 to 9
    if (currentCount >= 1 && currentCount <= 9) {
      // If the user changed to a DIFFERENT digit count, reset the lock immediately
      if (this.lastCommittedDigit !== currentCount && this.consecutiveFrames >= 4) {
        this.isAwaitingReset = false;
      }

      let shouldTriggerCommit = false;
      if (isStable && cooldownPassed && !this.isAwaitingReset) {
        shouldTriggerCommit = true;
        this.lastCommittedTime = now;
        this.isAwaitingReset = true; // Prevents holding same gesture from spamming
        this.lastCommittedDigit = currentCount;
      }

      return {
        isStable,
        consecutiveFrames: this.consecutiveFrames,
        shouldTriggerCommit,
        digitToCommit: shouldTriggerCommit ? currentCount : undefined,
      };
    }

    return {
      isStable: false,
      consecutiveFrames: this.consecutiveFrames,
      shouldTriggerCommit: false,
    };
  }

  public reset() {
    this.stableCount = -1;
    this.consecutiveFrames = 0;
    this.isAwaitingReset = false;
    this.lastCommittedDigit = -1;
  }
}
