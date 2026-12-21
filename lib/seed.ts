export function hashString(input: string): number {
  let hash = 2166136261
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function seededHex(seed: string, length: number): string {
  let state = hashString(seed) || 1
  let output = ''
  while (output.length < length) {
    state ^= state << 13
    state >>>= 0
    state ^= state >>> 17
    state ^= state << 5
    state >>>= 0
    output += state.toString(16).padStart(8, '0')
  }
  return output.slice(0, length).toUpperCase()
}

export function seededInt(seed: string, max: number): number {
  return max <= 0 ? 0 : hashString(seed) % max
}

export function buildWalletAddress(prefix: string, suffix: string, seed: string): string {
  return `0x${prefix.toUpperCase()}${seededHex(`wallet-${seed}`, 32)}${suffix.toUpperCase()}`
}

export function buildTxHash(seed: string): string {
  return `0x${seededHex(`txhash-${seed}`, 64)}`
}

export function seededTxId(seed: string): string {
  return `TXN-${seededHex(`txn-${seed}`, 8)}`
}

export function randomHex(length: number): string {
  const bytes = new Uint8Array(Math.ceil(length / 2))
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, length)
    .toUpperCase()
}
