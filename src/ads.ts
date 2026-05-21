export type AdPlacement =
  | "rewarded_hint"
  | "rewarded_undo"
  | "rewarded_coin_doubler"
  | "rewarded_skip"
  | "interstitial_level_complete"
  | "interstitial_chapter_complete";

export interface AdReward {
  placement: AdPlacement;
  coins?: number;
  hints?: number;
  undos?: number;
}

/** Abstract ad provider — swap in a real SDK implementation behind this interface. */
export interface AdProvider {
  isRewardedAvailable(placement: AdPlacement): boolean;
  showRewarded(placement: AdPlacement, onReward: (reward: AdReward) => void, onClose: () => void): void;
  showInterstitial(placement: AdPlacement): void;
  shouldShowInterstitial(placement: AdPlacement): boolean;
}

/**
 * Placeholder ad provider for development.
 * Simulates rewarded ads with an 800ms delay and always grants rewards.
 * Interstitials are suppressed (shouldShowInterstitial returns false).
 */
export class PlaceholderAdProvider implements AdProvider {
  isRewardedAvailable(_placement: AdPlacement): boolean {
    return true;
  }

  showRewarded(placement: AdPlacement, onReward: (reward: AdReward) => void, onClose: () => void): void {
    // Simulate ad playback
    setTimeout(() => {
      onReward(this.getRewardForPlacement(placement));
    }, 800);

    // If the user would dismiss, we still reward — this is dev mode
    void onClose;
  }

  showInterstitial(_placement: AdPlacement): void {
    // No-op in development
  }

  shouldShowInterstitial(_placement: AdPlacement): boolean {
    return false;
  }

  private getRewardForPlacement(placement: AdPlacement): AdReward {
    switch (placement) {
      case "rewarded_hint":
        return { placement, hints: 3 };
      case "rewarded_undo":
        return { placement, undos: 3 };
      case "rewarded_coin_doubler":
        return { placement, coins: 100 };
      case "rewarded_skip":
        return { placement };
      default:
        return { placement };
    }
  }
}
