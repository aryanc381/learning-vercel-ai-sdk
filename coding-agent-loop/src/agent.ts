import { streamText, isStepCount, type ModelMessage } from 'ai'
import { model } from './model.js'
import { tools } from './tools/index.js'
import { buildSystemPrompt } from './prompt.js'
import { toolLine } from './lib/format.js'

export function runAgent(messages: ModelMessage[], abortSignal?: AbortSignal) {
  return streamText({
    model,
    system: buildSystemPrompt(),
    messages,
    tools,
    stopWhen: isStepCount(20),
    abortSignal,
    onToolExecutionStart: ({ toolCall }) => {
      console.log(`\n${toolLine(toolCall.toolName, toolCall.input)}`)
    },
  })
}
