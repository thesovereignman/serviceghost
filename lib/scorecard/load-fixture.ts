import { readFileSync } from 'fs'
import { join } from 'path'

// Read at build time: the sample scorecard page is prerendered, so these files never ship to a function
const FIXTURES_DIR = join(process.cwd(), 'lib', 'scorecard', 'fixtures')

export function loadFixture(file: string): any {
  return JSON.parse(readFileSync(join(FIXTURES_DIR, file), 'utf-8'))
}
