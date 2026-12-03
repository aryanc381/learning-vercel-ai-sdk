const BLOCKED: [RegExp, string][] = [
  [/\brm\s+-\w*[rf]/, 'recursive or forced delete'],
  [/\bsudo\b/, 'sudo'],
  [/\b(curl|wget)\b.*\|\s*(sh|bash)/, 'piping a download into a shell'],
  [/\bmkfs\b|\bdd\s+if=/, 'disk-level command'],
  [/:\(\)\s*\{/, 'fork bomb'],
]

export function blockedReason(command: string): string | null {
  const hit = BLOCKED.find(([pattern]) => pattern.test(command))
  return hit ? hit[1] : null
}
