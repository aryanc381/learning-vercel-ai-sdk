import { ModelMessage, streamText, tool } from 'ai';
import * as readline from 'node:readline/promises';
import 'dotenv/config';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { z } from 'zod';

const cloudflare = createOpenAICompatible({
    name: 'cloudflare',
    baseURL: `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/v1`,
    apiKey: process.env.CLOUDFLARE_API_TOKEN
})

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
      model: cloudflare(process.env.CLOUDFLARE_AI_MODEL!),
      messages,
      tools: {
        weather: tool({
            description: 'Get the weather in a location in celsius',
            inputSchema: z.object({
                location: z.string().describe('The location to get temperature for')
            }),
            execute: async ({ location }) => {
                const temperature = Math.round(Math.random() * (90 - 32) + 32);
                return {
                    location, temperature
                }
            }
        }),
      }
    });

    let fullResponse = '';
    process.stdout.write('\nAssistant: ');
    for await (const delta of result.textStream) {
      fullResponse += delta;
      process.stdout.write(delta);
    }
    process.stdout.write('\n\n');

    console.log(await result.toolCalls);
    console.log(await result.toolResults);
    messages.push({ role: 'assistant', content: fullResponse });
  }
}

main().catch(console.error);