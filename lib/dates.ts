function pad(value: number): string {
  return value.toString().padStart(2, '0')
}

export function dateKeyUtc(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function parseKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

export function addDays(key: string, days: number): string {
  const date = parseKey(key)
  date.setUTCDate(date.getUTCDate() + days)
  return dateKeyUtc(date)
}

export function addMonths(key: string, months: number): string {
  const date = parseKey(key)
  date.setUTCMonth(date.getUTCMonth() + months)
  return dateKeyUtc(date)
}

export function daysBetween(fromKey: string, toKey: string): number {
  return Math.round((parseKey(toKey).getTime() - parseKey(fromKey).getTime()) / 86_400_000)
}

export function isoAt(key: string, hour: number, minute = 0, second = 0): string {
  return `${key}T${pad(hour)}:${pad(minute)}:${pad(second)}.000Z`
}

/** 0 = Monday … 6 = Sunday */
export function weekdayIndex(key: string): number {
  return (parseKey(key).getUTCDay() + 6) % 7
}

export function startOfWeek(key: string): string {
  return addDays(key, -weekdayIndex(key))
}

/**
 * Single "today" anchor for the whole demo dataset, resolved in UTC so the
 * server and browser always agree on which calendar day a record belongs to.
 */
export const TODAY_KEY = dateKeyUtc(new Date())

export function daysAgo(days: number): string {
  return addDays(TODAY_KEY, -days)
}
