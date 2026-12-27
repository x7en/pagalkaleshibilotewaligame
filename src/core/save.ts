export interface SaveData {
  version: number; love: number;
  today: { fed: boolean; played: boolean; cuddled: boolean; walked: boolean };
  coins: number; owned: string[]; fish: string[]; keepsakes: string[];
  seenMemories: string[]; soundOn: boolean;
  lastDate: string;
}
const KEY = 'molly.save.v1';
const DEF: SaveData = { version:1, love:0, today:{fed:false,played:false,cuddled:false,walked:false}, coins:0, owned:[], fish:[], keepsakes:[], seenMemories:[], soundOn:true, lastDate: todayStr() };
function todayStr(): string { return new Date().toISOString().slice(0,10); }
export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEF };
    const p = JSON.parse(raw);
    const s = { ...DEF, ...p, today: { ...DEF.today, ...(p.today||{}) } };
    if (s.lastDate !== todayStr()) s.today = { fed:false, played:false, cuddled:false, walked:false };
    return s;
  } catch { return { ...DEF }; }
}
export function writeSave(d: SaveData): void { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} }
export function resetToday(d: SaveData): void { d.today = { fed:false, played:false, cuddled:false, walked:false }; d.lastDate = todayStr(); }
