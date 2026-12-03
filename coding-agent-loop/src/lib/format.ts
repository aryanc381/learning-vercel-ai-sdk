import type { LanguageModelUsage } from 'ai'

export const dim = (text: string) => `\x1b[2m${text}\x1b[0m`

export function toolLine(name: string, input: unknown): string {
  const args = (input ?? {}) as Record<string, unknown>
  return dim(`  ● ${name}  ${args.path ?? args.command ?? args.dir ?? ''}`)
}

export function usageLine(steps: number, usage: LanguageModelUsage): string {
  const count = (n: number | undefined) => (n ?? 0).toLocaleString('en-US')
  const label = steps === 1 ? 'step' : 'steps'
  return dim(`  ${steps} ${label} · ${count(usage.inputTokens)} in · ${count(usage.outputTokens)} out`)
}
