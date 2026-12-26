export interface SaveData {
  version: number;
  love: number;
  today: {
    fed: boolean;
    played: boolean;
    cuddled: boolean;
  };
  coins: number;
  owned: string[];
  fish: string[];
  keepsakes: string[];
  seenMemories: string[];
  soundOn: boolean;
}

const SAVE_KEY = 'molly.save.v1';

const DEFAULT_SAVE: SaveData = {
  version: 1,
  love: 0,
  today: { fed: false, played: false, cuddled: false },
  coins: 0,
  owned: [],
  fish: [],
  keepsakes: [],
  seenMemories: [],
  soundOn: true,
};

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...DEFAULT_SAVE, today: freshToday() };
    const parsed = JSON.parse(raw);
    if (parsed.version !== DEFAULT_SAVE.version) {
      // migrate in the future
    }
    return { ...DEFAULT_SAVE, ...parsed };
  } catch {
    return { ...DEFAULT_SAVE, today: freshToday() };
  }
}

export function writeSave(data: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // storage full or blocked
  }
}

export function freshToday(): SaveData['today'] {
  return { fed: false, played: false, cuddled: false };
}
