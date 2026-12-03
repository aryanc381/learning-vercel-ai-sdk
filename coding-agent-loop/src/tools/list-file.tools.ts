import { tool } from 'ai'
import { z } from 'zod'
import { readdir } from 'node:fs/promises'
import { resolveInRoot } from '../lib/paths.js'

export const listFiles = tool({
  description: 'List the files and folders in a directory of the project',
  inputSchema: z.object({
    dir: z.string().default('.').describe('Directory relative to the project root'),
  }),
  execute: async ({ dir }) => {
    try {
      const entries = await readdir(resolveInRoot(dir), { withFileTypes: true })
      return entries.map(e => (e.isDirectory() ? `${e.name}/` : e.name))
    } catch (e) {
      return { error: (e as Error).message }
    }
  },
})
