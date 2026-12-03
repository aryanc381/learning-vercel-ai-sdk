import { runAgent } from './agent.js'
import { terminal } from './lib/terminal.js'
import { dim, usageLine } from './lib/format.js'
import { closeDanglingToolCalls } from './lib/history.js'
import { loadLatestSession, newSessionId, saveSession, type Session } from './lib/sessions.js'

async function ask(prompt: string): Promise<string | null> {
  try {
    return await terminal.question(prompt)
  } catch {
    return null
  }
}

async function runTurn(session: Session, input: string, signal: AbortSignal) {
  const { messages } = session
  const before = messages.length
  messages.push({ role: 'user', content: input })

  const markStopped = () => {
    messages.push({ role: 'assistant', content: '[Run stopped by the user.]' })
    console.log(dim('\n  stopped\n'))
  }

  try {
    const result = runAgent(messages, signal)

    let answering = false
    for await (const delta of result.textStream) {
      if (!answering) {
        process.stdout.write('\nAssistant: ')
        answering = true
      }
      process.stdout.write(delta)
    }
    if (signal.aborted) return markStopped()

    messages.push(...(await result.responseMessages))
    session.messages = closeDanglingToolCalls(messages)
    const steps = (await result.steps).length
    console.log(`\n\n${usageLine(steps, await result.totalUsage)}\n`)
  } catch (error) {
    if (signal.aborted) return markStopped()
    messages.length = before
    console.error(error)
  }
}

async function resumeLatest(session: Session) {
  const latest = await loadLatestSession()
  if (!latest) return console.log(dim('  no saved session\n'))
  Object.assign(session, { ...latest, messages: closeDanglingToolCalls(latest.messages) })
  console.log(dim(`  resumed ${latest.id} · ${latest.messages.length} messages\n`))
}

export async function startCli() {
  const session: Session = { id: newSessionId(), messages: [] }
  let activeRun: AbortController | null = null

  terminal.on('SIGINT', () => (activeRun ? activeRun.abort() : terminal.close()))

  while (true) {
    const input = (await ask('You: '))?.trim()
    if (input === undefined || input === '/exit') break
    if (!input) continue

    if (input === '/new') {
      Object.assign(session, { id: newSessionId(), messages: [] })
      console.log(dim('  new session\n'))
      continue
    }
    if (input === '/resume') {
      await resumeLatest(session)
      continue
    }

    activeRun = new AbortController()
    try {
      await runTurn(session, input, activeRun.signal)
    } finally {
      activeRun = null
    }
    await saveSession(session)
  }

  terminal.close()
}
