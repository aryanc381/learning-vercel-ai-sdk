import { terminal } from './terminal.js'

let alwaysAllow = false

export async function approve(action: string, signal?: AbortSignal): Promise<boolean> {
  if (alwaysAllow) return true

  let answer: string
  try {
    answer = await terminal.question(`  Allow: ${action}\n  [y]es / [n]o / [a]lways this session: `, { signal })
  } catch {
    return false
  }

  const choice = answer.trim().toLowerCase()
  if (choice === 'a') {
    alwaysAllow = true
    return true
  }
  return choice === 'y' || choice === 'yes'
}
