import path from 'node:path'

const root = process.cwd()

export function resolveInRoot(p: string): string {
  const full = path.resolve(root, p)
  if (full !== root && !full.startsWith(root + path.sep)) {
    throw new Error(`Path outside project: ${p}`)
  }
  return full
}
