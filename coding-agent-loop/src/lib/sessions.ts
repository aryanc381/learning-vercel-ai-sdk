import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { ModelMessage } from 'ai'

export type Session = { id: string; messages: ModelMessage[] }

const DIR = path.join(process.cwd(), '.sessions')

export function newSessionId(): string {
  return new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
}

export async function saveSession({ id, messages }: Session): Promise<void> {
  await mkdir(DIR, { recursive: true })
  await writeFile(path.join(DIR, `${id}.json`), JSON.stringify(messages, null, 2), 'utf8')
}

export async function loadLatestSession(): Promise<Session | null> {
  try {
    const files = (await readdir(DIR)).filter(file => file.endsWith('.json')).sort()
    const latest = files.at(-1)
    if (!latest) return null
    const messages = JSON.parse(await readFile(path.join(DIR, latest), 'utf8')) as ModelMessage[]
    return { id: latest.replace('.json', ''), messages }
  } catch {
    return null
  }
}
