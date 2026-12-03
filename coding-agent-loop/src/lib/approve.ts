import { terminal } from './terminal.js'

let alwaysAllow = false

export async function approve(action: string): Promise<boolean> {
  if (alwaysAllow) return true

  const answer = (
    await terminal.question(`\nAllow: ${action}\n[y]es / [n]o / [a]lways this session: `)
  ).trim().toLowerCase()

  if (answer === 'a') {
    alwaysAllow = true
    return true
  }
  return answer === 'y' || answer === 'yes'
}
