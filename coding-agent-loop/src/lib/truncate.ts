const MAX_CHARS = 10_000

export function truncate(text: string): string {
  if (text.length <= MAX_CHARS) return text
  const half = MAX_CHARS / 2
  const cut = text.length - MAX_CHARS
  return `${text.slice(0, half)}\n\n[... ${cut} characters cut ...]\n\n${text.slice(-half)}`
}
