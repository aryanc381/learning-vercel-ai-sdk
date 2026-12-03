import { streamText, isStepCount, type ModelMessage } from 'ai'
import { model } from './model.js'
import { tools } from './tools/index.js'

export function runAgent(messages: ModelMessage[]) {
  return streamText({
    model,
    messages,
    tools,
    stopWhen: isStepCount(20),
    onStepEnd: ({ toolCalls }) => {
      for (const call of toolCalls) {
        console.log(`\n[${call.toolName}] ${JSON.stringify(call.input)}`)
      }
    },
  })
}
