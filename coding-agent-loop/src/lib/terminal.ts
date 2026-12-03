import * as readline from 'node:readline/promises'

export const terminal = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
})
