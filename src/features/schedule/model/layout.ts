import type { ScheduleItem } from './types'

export interface PlacedItem {
  item: ScheduleItem
  /** Minutes from local midnight, clipped to the day. */
  start: number
  end: number
  lane: number
  lanes: number
}

const DAY_MINUTES = 24 * 60

/** Places one day's items side by side where they overlap (greedy lanes per cluster of overlaps). */
export function placeDay(items: ScheduleItem[], day: Date): PlacedItem[] {
  const dayStart = day.getTime()
  const spans = items
    .map((item) => ({
      item,
      start: Math.max(0, (new Date(item.startsAt).getTime() - dayStart) / 60_000),
      end: Math.min(DAY_MINUTES, (new Date(item.endsAt).getTime() - dayStart) / 60_000),
    }))
    .filter((span) => span.end > 0 && span.start < DAY_MINUTES)
    .sort((a, b) => a.start - b.start || b.end - a.end)

  const placed: PlacedItem[] = []
  let cluster: PlacedItem[] = []
  let clusterEnd = -1
  const close = () => {
    const lanes = Math.max(1, ...cluster.map((p) => p.lane + 1))
    cluster.forEach((p) => (p.lanes = lanes))
    cluster = []
  }

  for (const span of spans) {
    if (span.start >= clusterEnd) {
      close()
      clusterEnd = -1
    }
    const used = new Set(cluster.filter((p) => p.end > span.start).map((p) => p.lane))
    let lane = 0
    while (used.has(lane)) lane += 1
    const entry = { ...span, lane, lanes: 1 }
    cluster.push(entry)
    placed.push(entry)
    clusterEnd = Math.max(clusterEnd, span.end)
  }
  close()
  return placed
}

/** The hours the grid shows: 07:00–21:00, widened to fit anything earlier or later. */
export function visibleHours(placed: PlacedItem[]) {
  let first = 7
  let last = 21
  for (const p of placed) {
    first = Math.min(first, Math.floor(p.start / 60))
    last = Math.max(last, Math.ceil(p.end / 60))
  }
  return { first, last: Math.min(24, last) }
}
