import { ModelMessage, streamText } from 'ai';
import * as readline from 'node:readline/promises';
import 'dotenv/config';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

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
    });

    let fullResponse = '';
    process.stdout.write('\nAssistant: ');
    for await (const delta of result.textStream) {
      fullResponse += delta;
      process.stdout.write(delta);
    }
    process.stdout.write('\n\n');

    messages.push({ role: 'assistant', content: fullResponse });
  }
}

main().catch(console.error);