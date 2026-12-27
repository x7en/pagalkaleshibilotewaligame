export type Spot = 'bed'|'couch'|'tv'|'food'|'library'|'rug'|'door'|'stairs_top'|'kitchen'|'bathroom'|'living';
export interface RoutineResult { spot: Spot; caption: string; room: string; }
const S: Array<{s:number;e:number;spot:Spot;caption:string;room:string}> = [
  {s:6,e:9,spot:'food',caption:'bowl',room:'kitchen'},
  {s:9,e:12,spot:'tv',caption:'tv',room:'living'},
  {s:12,e:15,spot:'bed',caption:'bed',room:'living'},
  {s:15,e:18,spot:'rug',caption:'play',room:'living'},
  {s:18,e:21,spot:'food',caption:'bowl',room:'kitchen'},
  {s:21,e:24,spot:'bed',caption:'asleep',room:'living'},
  {s:0,e:6,spot:'bed',caption:'asleep',room:'living'},
];
export function routine(hour: number): RoutineResult {
  for (const r of S) { if (r.s < r.e ? (hour >= r.s && hour < r.e) : (hour >= r.s || hour < r.e)) return { spot: r.spot, caption: r.caption, room: r.room }; }
  return { spot: 'bed', caption: 'asleep', room: 'living' };
}
export function getHour(d?: Date): number { return (d ?? new Date()).getHours(); }
