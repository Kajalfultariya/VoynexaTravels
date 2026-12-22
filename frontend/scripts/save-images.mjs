// Usage: put your 7 image data URLs in scripts/images.txt (one per line, in this order:
// Denpasar, Dubai, New Delhi, Hanoi, Mumbai, Toronto, Bengaluru), then run: node scripts/save-images.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const names = ['denpasar', 'dubai', 'new-delhi', 'hanoi', 'mumbai', 'toronto', 'bengaluru']
const lines = readFileSync(new URL('./images.txt', import.meta.url), 'utf8').split(/\r?\n/).map(l => l.trim()).filter(Boolean)
if (lines.length !== names.length) throw new Error(`Expected ${names.length} lines, found ${lines.length}`)
mkdirSync(new URL('../public/trending/', import.meta.url), { recursive: true })
lines.forEach((l, i) => {
  const m = l.match(/^data:image\/webp;base64,(.+)$/)
  if (!m) throw new Error(`Line ${i + 1} is not a data:image/webp;base64 URL`)
  writeFileSync(new URL(`../public/trending/${names[i]}.webp`, import.meta.url), Buffer.from(m[1], 'base64'))
  console.log('saved', names[i] + '.webp')
})
