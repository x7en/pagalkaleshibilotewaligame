// Molly's daily routine based on real clock
export type RoutineSpot =
  | 'bed'
  | 'couch'
  | 'tv'
  | 'food'
  | 'library'
  | 'rug'
  | 'door'
  | 'stairs_top';

export interface RoutineResult {
  spot: RoutineSpot;
  caption: string;
}

const SCHEDULE: Array<{ start: number; end: number; spot: RoutineSpot; caption: string }> = [
  { start: 6, end: 9, spot: 'food', caption: 'bowl' },
  { start: 9, end: 12, spot: 'couch', caption: 'tv' },
  { start: 12, end: 15, spot: 'bed', caption: 'bed' },
  { start: 15, end: 18, spot: 'rug', caption: 'play' },
  { start: 18, end: 21, spot: 'food', caption: 'bowl' },
  { start: 21, end: 24, spot: 'bed', caption: 'asleep' },
  { start: 0, end: 6, spot: 'bed', caption: 'asleep' },
];

export function routine(hour: number): RoutineResult {
  for (const entry of SCHEDULE) {
    if (entry.start < entry.end) {
      if (hour >= entry.start && hour < entry.end) {
        return { spot: entry.spot, caption: entry.caption };
      }
    } else {
      // wraps midnight
      if (hour >= entry.start || hour < entry.end) {
        return { spot: entry.spot, caption: entry.caption };
      }
    }
  }
  return { spot: 'bed', caption: 'asleep' };
}

export function getHour(date?: Date): number {
  const d = date ?? new Date();
  return d.getHours();
}
