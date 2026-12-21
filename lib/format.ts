const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const usdWholeFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const amountFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const integerFormatter = new Intl.NumberFormat('en-US')

const shortDateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const longDateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const dayMonthFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
})

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'UTC',
})

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function formatNira(value: number, options: { unit?: boolean } = {}): string {
  const text = amountFormatter.format(value)
  return options.unit === false ? text : `${text} NIRA`
}

export function formatUsd(value: number): string {
  return usdFormatter.format(value)
}

export function formatUsdWhole(value: number): string {
  return Number.isInteger(value) ? usdWholeFormatter.format(value) : usdFormatter.format(value)
}

export function formatUsdCompact(value: number): string {
  if (Number.isInteger(value)) return usdWholeFormatter.format(value)
  return usdFormatter.format(value)
}

export function formatInteger(value: number): string {
  return integerFormatter.format(value)
}

/** "20 Dec 2026" — date keys and ISO strings are both formatted in UTC. */
export function formatDate(value: string): string {
  return shortDateFormatter.format(new Date(value.length === 10 ? `${value}T00:00:00.000Z` : value))
}

/** "15 August 2026" */
export function formatDateLong(value: string): string {
  return longDateFormatter.format(new Date(value.length === 10 ? `${value}T00:00:00.000Z` : value))
}

/** "20 Dec" — compact chart axis labels. */
export function formatDayMonth(value: string): string {
  return dayMonthFormatter.format(new Date(value.length === 10 ? `${value}T00:00:00.000Z` : value))
}

/** "20 Dec 2026, 14:05 UTC" */
export function formatDateTime(value: string): string {
  return `${dateTimeFormatter.format(new Date(value))} UTC`
}

/** "14:05 UTC" */
export function formatTime(value: string): string {
  return `${timeFormatter.format(new Date(value))} UTC`
}

export function shortAddress(address: string): string {
  if (address.length <= 12) return address
  return `${address.slice(0, 6)}…${address.slice(-4)}`
}

export function shortHash(hash: string): string {
  if (hash.length <= 16) return hash
  return `${hash.slice(0, 8)}…${hash.slice(-6)}`
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function truncateMiddle(value: string, head = 14, tail = 10): string {
  if (value.length <= head + tail + 1) return value
  return `${value.slice(0, head)}…${value.slice(-tail)}`
}
