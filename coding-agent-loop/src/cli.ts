import { ModelMessage } from 'ai';
import { runAgent } from './agent.js'
import { terminal } from './lib/terminal.js'

export async function startCli() {
    const messages: ModelMessage[] = [];

    while(true) {
        const input = await terminal.question('You: ')
        if (input === '/exit') break
        messages.push({ role: 'user', content: input });

        const result = runAgent(messages)

        process.stdout.write('\nAssistant: ')
        for await (const delta of result.textStream) {
            process.stdout.write(delta)
        }
        process.stdout.write('\n\n')

        messages.push(...(await result.responseMessages))
    }
    terminal.close();
}