import { tool } from 'ai'
import { z } from 'zod'
import { exec } from 'node:child_process'
import { promisify } from 'node:util'
import { truncate } from '../lib/truncate.js'
import { approve } from '../lib/approve.js'
import { blockedReason } from '../lib/deny.js'

const run = promisify(exec)
const TIMEOUT_MS = 10_000

export const bash = tool({
  description: 'Run a shell command in the project root and return its output. Use it to run scripts and tests. Commands that never finish are killed after 10 seconds',
  inputSchema: z.object({
    command: z.string().describe('The shell command to run'),
  }),
  execute: async ({ command }, { abortSignal }) => {
    const blocked = blockedReason(command)
    if (blocked) return { error: `blocked: ${blocked}` }
    if (!(await approve(`run: ${command}`, abortSignal))) return { error: 'user denied' }

    try {
      const { stdout, stderr } = await run(command, { cwd: process.cwd(), timeout: TIMEOUT_MS, signal: abortSignal })
      return { exitCode: 0, stdout: truncate(stdout), stderr: truncate(stderr) }
    } catch (e) {
      const err = e as { code?: number; killed?: boolean; stdout?: string; stderr?: string; message: string }
      return {
        exitCode: typeof err.code === 'number' ? err.code : null,
        timedOut: err.killed === true,
        stdout: truncate(err.stdout ?? ''),
        stderr: truncate(err.stderr ?? err.message),
      }
    }
  },
})
