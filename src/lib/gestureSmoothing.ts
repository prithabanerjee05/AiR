/**
 * Manages consecutive frame validation, gesture stabilization,
 * and input debouncing with mandatory release intervals.
 */
export class GestureStabilizer {
  private stableCount: number = -1;
  private consecutiveFrames: number = 0;
  private lastCommittedTime: number = -Infinity;
  private isAwaitingRelease: boolean = false;
  private readonly requiredFrames: number;
  private readonly cooldownMs: number;

  constructor(requiredFrames = 12, cooldownMs = 1200) {
    this.requiredFrames = requiredFrames;
    this.cooldownMs = cooldownMs;
  }

  public update(currentCount: number): {
    isStable: boolean;
    consecutiveFrames: number;
    shouldTriggerCommit: boolean;
  } {
    const now = performance.now();

    // Check if user has released the hand (0 fingers or neutral fist)
    if (currentCount === 0) {
      this.isAwaitingRelease = false;
      this.consecutiveFrames = 0;
      this.stableCount = 0;
      return { isStable: false, consecutiveFrames: 0, shouldTriggerCommit: false };
    }

    if (currentCount === this.stableCount) {
      this.consecutiveFrames++;
    } else {
      this.stableCount = currentCount;
      this.consecutiveFrames = 1;
    }

    const isStable = this.consecutiveFrames >= this.requiredFrames;
    const cooldownPassed = now - this.lastCommittedTime > this.cooldownMs;

    let shouldTriggerCommit = false;
    if (isStable && cooldownPassed && !this.isAwaitingRelease) {
      shouldTriggerCommit = true;
      this.lastCommittedTime = now;
      this.isAwaitingRelease = true; // Prevents holding from spamming repeated entries
    }

    return {
      isStable,
      consecutiveFrames: this.consecutiveFrames,
      shouldTriggerCommit,
    };
  }

  public reset() {
    this.stableCount = -1;
    this.consecutiveFrames = 0;
    this.isAwaitingRelease = false;
  }
}
