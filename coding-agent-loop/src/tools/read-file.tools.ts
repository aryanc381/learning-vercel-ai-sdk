import { tool } from 'ai'
import { z } from 'zod'
import { readFile as read } from 'node:fs/promises'
import { resolveInRoot } from '../lib/paths.js'

const MAX_CHARS = 20_000

export const readFile = tool({
  description: 'Read the text content of a file in the project',
  inputSchema: z.object({
    path: z.string().describe('File path relative to the project root'),
  }),
  execute: async ({ path }) => {
    try {
      const text = await read(resolveInRoot(path), 'utf8')
      if (text.length <= MAX_CHARS) return text
      return `${text.slice(0, MAX_CHARS)}\n\n[truncated: file has ${text.length} characters]`
    } catch (e) {
      return { error: (e as Error).message }
    }
  },
})
