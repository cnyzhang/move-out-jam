import type { SkinId } from "./types";

const storageKey = "move-out-jam-save-v1";

export interface SaveData {
  unlockedLevel: number;
  coins: number;
  starsByLevel: Record<number, number>;
  equippedSkin: SkinId;
  ownedSkins: SkinId[];
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { unlockedLevel: 1, coins: 0, starsByLevel: {}, equippedSkin: "classic", ownedSkins: ["classic"] };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      unlockedLevel: parsed.unlockedLevel ?? 1,
      coins: parsed.coins ?? 0,
      starsByLevel: parsed.starsByLevel ?? {},
      equippedSkin: parsed.equippedSkin ?? "classic",
      ownedSkins: parsed.ownedSkins ?? ["classic"],
    };
  } catch {
    return { unlockedLevel: 1, coins: 0, starsByLevel: {}, equippedSkin: "classic", ownedSkins: ["classic"] };
  }
}

export function saveProgress(data: SaveData): void {
  localStorage.setItem(storageKey, JSON.stringify(data));
}
