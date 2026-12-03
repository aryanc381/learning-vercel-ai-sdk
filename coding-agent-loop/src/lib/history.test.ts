import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { ModelMessage } from 'ai'
import { closeDanglingToolCalls } from './history.js'

const call = (id: string): ModelMessage => ({
  role: 'assistant',
  content: [{ type: 'tool-call', toolCallId: id, toolName: 'bash', input: { command: 'ls' } }],
})

const result = (id: string): ModelMessage => ({
  role: 'tool',
  content: [{ type: 'tool-result', toolCallId: id, toolName: 'bash', output: { type: 'text', value: 'ok' } }],
})

test('leaves a complete history unchanged', () => {
  const history: ModelMessage[] = [{ role: 'user', content: 'hi' }, call('a'), result('a'), { role: 'assistant', content: 'done' }]
  assert.deepEqual(closeDanglingToolCalls(history), history)
})

test('adds an error result right after an unanswered tool call', () => {
  const fixed = closeDanglingToolCalls([{ role: 'user', content: 'hi' }, call('a')])

  assert.equal(fixed.length, 3)
  assert.deepEqual(fixed[2], {
    role: 'tool',
    content: [{ type: 'tool-result', toolCallId: 'a', toolName: 'bash', output: { type: 'error-text', value: 'Tool did not run.' } }],
  })
})

test('only closes the calls that have no result', () => {
  const fixed = closeDanglingToolCalls([call('a'), result('a'), call('b')])

  assert.equal(fixed.length, 4)
  assert.equal(fixed[3].role, 'tool')
  assert.match(JSON.stringify(fixed[3]), /"toolCallId":"b"/)
})

test('does not change the input array', () => {
  const history: ModelMessage[] = [call('a')]
  closeDanglingToolCalls(history)
  assert.equal(history.length, 1)
})
