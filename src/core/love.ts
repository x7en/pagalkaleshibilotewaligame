const HEARTS_PER_LEVEL = 20;

export interface LoveState {
  points: number;
  level: number;
  progressInLevel: number;
}

export function loveState(points: number): LoveState {
  const level = Math.floor(points / HEARTS_PER_LEVEL);
  const progressInLevel = points - level * HEARTS_PER_LEVEL;
  return { points, level, progressInLevel };
}

export function addLove(current: number, amount: number): number {
  // Love only grows
  return Math.max(current, current + amount);
}
