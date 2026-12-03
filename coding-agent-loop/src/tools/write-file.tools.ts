import { tool } from 'ai'
import { z } from 'zod'
import { mkdir, writeFile } from 'node:fs/promises'
import nodePath from 'node:path'
import { resolveInRoot } from '../lib/paths.js'
import { approve } from '../lib/approve.js'

export const writeFileTool = tool({
  description: 'Create a new file or fully overwrite an existing one. For small changes to an existing file use edit_file instead',
  inputSchema: z.object({
    path: z.string().describe('File path relative to the project root'),
    content: z.string().describe('The full content of the file'),
  }),
  execute: async ({ path, content }, { abortSignal }) => {
    try {
      const full = resolveInRoot(path)
      if (!(await approve(`write ${path} (${content.length} characters)`, abortSignal))) return { error: 'user denied' }
      await mkdir(nodePath.dirname(full), { recursive: true })
      await writeFile(full, content, 'utf8')
      return `wrote ${path} (${content.length} characters)`
    } catch (e) {
      return { error: (e as Error).message }
    }
  },
})
