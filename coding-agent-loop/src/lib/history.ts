import type { ModelMessage } from 'ai'

const NOT_RUN = 'Tool did not run.'

export function closeDanglingToolCalls(messages: ModelMessage[]): ModelMessage[] {
  const answered = new Set<string>()
  for (const message of messages) {
    if (message.role !== 'tool') continue
    for (const part of message.content) {
      if (part.type === 'tool-result') answered.add(part.toolCallId)
    }
  }

  return messages.flatMap((message): ModelMessage[] => {
    if (message.role !== 'assistant' || typeof message.content === 'string') return [message]

    const unanswered = message.content.flatMap(part =>
      part.type === 'tool-call' && !answered.has(part.toolCallId) ? [part] : [],
    )
    if (unanswered.length === 0) return [message]

    return [
      message,
      {
        role: 'tool',
        content: unanswered.map(call => ({
          type: 'tool-result',
          toolCallId: call.toolCallId,
          toolName: call.toolName,
          output: { type: 'error-text', value: NOT_RUN },
        })),
      },
    ]
  })
}
