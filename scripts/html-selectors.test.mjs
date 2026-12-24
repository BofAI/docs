import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import test from 'node:test'

const require = createRequire(import.meta.url)

// The search and blog plugins install different versions of Cheerio.
for (const plugin of ['@easyops-cn/docusaurus-search-local', '@docusaurus/plugin-content-blog']) {
  test(`${plugin} can select text from parsed HTML`, () => {
    const requireFromPlugin = createRequire(require.resolve(plugin))
    const { load } = requireFromPlugin('cheerio')
    const $ = load('<article><h1>钱包 &amp; API</h1><p>Intro</p><p>Details</p></article>')
    assert.equal($('article > h1').text(), '钱包 & API')
    assert.equal($('article').find('p:first').text(), 'Intro')
  })
}
