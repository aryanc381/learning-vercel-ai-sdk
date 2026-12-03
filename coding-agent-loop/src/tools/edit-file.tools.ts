import { tool } from 'ai'
import { z } from 'zod'
import { readFile, writeFile } from 'node:fs/promises'
import { resolveInRoot } from '../lib/paths.js'
import { approve } from '../lib/approve.js'

export const editFile = tool({
  description: 'Replace one exact piece of text in an existing file. `old` must match the file exactly once, so include enough surrounding lines to make it unique. Read the file first',
  inputSchema: z.object({
    path: z.string().describe('File path relative to the project root'),
    old: z.string().describe('The exact text to replace'),
    new: z.string().describe('The text to put in its place'),
  }),
  execute: async ({ path, old, new: replacement }, { abortSignal }) => {
    try {
      const full = resolveInRoot(path)
      const text = await readFile(full, 'utf8')
      const matches = text.split(old).length - 1
      if (matches === 0) return { error: 'old text not found. Read the file again and copy it exactly' }
      if (matches > 1) return { error: `old text matches ${matches} times. Include more surrounding lines` }
      if (!(await approve(`edit ${path}\n- ${old}\n+ ${replacement}`, abortSignal))) return { error: 'user denied' }
      await writeFile(full, text.replace(old, () => replacement), 'utf8')
      return `edited ${path}`
    } catch (e) {
      return { error: (e as Error).message }
    }
  },
})
