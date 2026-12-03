import { createWorkersAI } from "workers-ai-provider"

const workersai = createWorkersAI({
  accountId: process.env.CLOUDFLARE_ACCOUNT_ID!,
  apiKey: process.env.CLOUDFLARE_API_TOKEN!,
})

export const model = workersai(process.env.CLOUDFLARE_AI_MODEL!)