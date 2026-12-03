import { ModelMessage, streamText, tool, isStepCount } from 'ai';
import * as readline from 'node:readline/promises';
import 'dotenv/config';
import { createWorkersAI } from 'workers-ai-provider';
import { z } from 'zod';

const workersai = createWorkersAI({
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID!,
    apiKey: process.env.CLOUDFLARE_API_TOKEN!,
});

const terminal = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const messages: ModelMessage[] = [];

async function main() {
  while (true) {
    const userInput = await terminal.question('You: ');

    messages.push({ role: 'user', content: userInput });

    const result = streamText({
      model: workersai(process.env.CLOUDFLARE_AI_MODEL!),
      messages,
      tools: {
        weather: tool({
            description: 'Get the weather in a location in celsius',
            inputSchema: z.object({
                location: z.string().describe('The location to get temperature for')
            }),
            execute: async ({ location }) => {
                const temperature = Math.round(Math.random() * 45 - 5);
                return {
                    location, temperature
                }
            }
        }),
      },
      stopWhen: isStepCount(5),
        onStepEnd: async ({ toolResults }) => {
            if (toolResults.length) {
            console.log(JSON.stringify(toolResults, null, 2));
            }
        },
    });

    process.stdout.write('\nAssistant: ');
    for await (const delta of result.textStream) {
      process.stdout.write(delta);
    }
    process.stdout.write('\n\n');

    messages.push(...(await result.responseMessages));
  }
}

main().catch(console.error);