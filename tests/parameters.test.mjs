import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { enrichToolSchema } from '../lib/catalog.js'

const descriptions = JSON.parse(readFileSync(new URL('../lib/param-descriptions.json', import.meta.url), 'utf8'))
const doc = readFileSync(new URL('../PARAMETERS.md', import.meta.url), 'utf8')

test('parameter descriptions cover per-tool and global fields', () => {
  assert.ok(Object.keys(descriptions.tools ?? {}).length >= 150)
  assert.ok(Object.keys(descriptions.global ?? {}).length >= 300)
  assert.match(descriptions.tools.capture_adb_screen.output_directory, /captured PNG/)
})

test('enrichToolSchema prefers the per-tool description over the global fallback', () => {
  const schema = enrichToolSchema({
    type: 'object',
    required: ['serial'],
    properties: {
      serial: { type: 'string' },
      output_directory: { type: 'string' },
      address: { type: 'string' },
    },
  }, 'capture_adb_screen')
  assert.match(schema.properties.serial.description, /adb devices/)
  assert.match(schema.properties.output_directory.description, /captured PNG/)
  assert.match(schema.properties.address.description, /address/i)
  assert.equal(schema.required[0], 'serial')
})

test('PARAMETERS.md lists every tool and workflow in both languages', () => {
  assert.match(doc, /English/)
  assert.match(doc, /简体中文/)
  const toolHeadings = doc.match(/^#### `/gm) ?? []
  assert.ok(toolHeadings.length >= 548, `expected 274 tools twice, saw ${toolHeadings.length}`)
  assert.match(doc, /### Guided workflows/)
  assert.match(doc, /### 引导式工作流/)
  for (const workflow of ['investigate_feature', 'compare_application_versions', 'trace_crash']) {
    assert.ok(doc.includes(`#### \`${workflow}\``), `missing workflow ${workflow}`)
  }
  assert.match(doc, /### How to read this reference/)
  assert.match(doc, /### 如何阅读本文档/)
})
