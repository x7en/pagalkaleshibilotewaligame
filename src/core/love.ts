const PER_LEVEL = 20;
export interface LoveState { points: number; level: number; progress: number; hearts: number; }
export function loveState(points: number): LoveState {
  const level = Math.floor(points / PER_LEVEL);
  const progress = points % PER_LEVEL;
  return { points, level, progress, hearts: Math.min(5, Math.ceil((progress / PER_LEVEL) * 5)) };
}
export function addLove(current: number, amount: number): number { return Math.max(current, current + amount); }
