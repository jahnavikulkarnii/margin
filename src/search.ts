// Lower-case and strip accents, so "Café" matches "cafe" and "CAFE".
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

// A note matches when every word of the query appears somewhere in it, in any order.
// An empty query matches everything.
export function matchesQuery(body: string, query: string): boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return true
  const text = normalize(body)
  return words.every((w) => text.includes(w))
}
