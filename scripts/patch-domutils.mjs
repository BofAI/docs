import { createHash, randomUUID } from 'node:crypto'
import { readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// domutils 4 dropped this re-export. Remove it once cheerio-select and
// css-select no longer call domutils.isTag on parsed HTML.
const entry = fileURLToPath(import.meta.resolve('domutils'))
const source = readFileSync(entry, 'utf8')
const reExport = 'export { isTag } from "domhandler";\n'
const original = source.startsWith(reExport) ? source.slice(reExport.length) : source
if (createHash('sha256').update(original).digest('hex') !== '8833c2c735d646f1e60989bad8a9fb7fcfc482bafd0333a44b19763b112bc8fa') {
  throw new Error(`Expected the domutils 4.1.2 entry point at ${entry}`)
}

if (source === original) {
  const temporary = `${entry}.${randomUUID()}.tmp`
  try {
    writeFileSync(temporary, reExport + original, { flag: 'wx' })
    renameSync(temporary, entry)
  } finally {
    rmSync(temporary, { force: true })
  }
}
