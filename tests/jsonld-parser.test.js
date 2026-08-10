/*!
Copyright 2012-2026 Sarven Capadisli <https://csarven.ca/>
Copyright 2023-2026 Virginia Balseiro <https://virginiabalseiro.com/>

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
*/

import { describe, it, expect } from 'vitest'
import { jsonldParser } from '../src/jsonld-parser.js'
import { parseAnnotation } from '../src/parse.js'
import { purposeToken } from '../src/purpose.js'

const OA = 'http://www.w3.org/ns/oa#'
const CONTEXT = 'http://www.w3.org/ns/anno.jsonld'
const source = 'https://example.org/doc'

const expanded = [{
  '@id': 'https://example.org/anno/1',
  '@type': [`${OA}Annotation`],
  [`${OA}motivatedBy`]: [{ '@id': `${OA}commenting` }],
  [`${OA}hasBody`]: [{ 'http://www.w3.org/1999/02/22-rdf-syntax-ns#value': [{ '@value': 'A note.' }] }],
  [`${OA}hasTarget`]: [{ '@id': source }],
}]

describe('jsonldParser', () => {
  it('reads expanded form', async () => {
    const annotation = await parseAnnotation(expanded)

    expect(purposeToken(annotation.motivatedBy)).toBe('commenting')
    expect(annotation.target.source).toBe(source)
  })

  it('reads a context that aliases the Web Annotation terms', async () => {
    const annotation = await parseAnnotation({
      '@context': {
        why: { '@id': `${OA}motivatedBy`, '@type': '@id' },
        what: { '@id': `${OA}hasTarget`, '@type': '@id' },
      },
      '@id': 'https://example.org/anno/2',
      '@type': `${OA}Annotation`,
      why: `${OA}commenting`,
      what: source,
    })

    expect(purposeToken(annotation.motivatedBy)).toBe('commenting')
    expect(annotation.target.source).toBe(source)
  })

  it('leaves a document already compacted against the Web Annotation context untouched', async () => {
    const document = { '@context': CONTEXT, id: 'https://example.org/anno/3', type: 'Annotation' }
    expect(await jsonldParser(document)).toBe(document)
  })

  it('leaves a context-less document untouched for the tolerant reader', async () => {
    const document = { id: 'https://example.org/anno/4', type: 'Annotation' }
    expect(await jsonldParser(document)).toBe(document)
  })

  it('parses a JSON string body', async () => {
    const nodes = await jsonldParser(JSON.stringify({ '@context': CONTEXT, id: source, type: 'Annotation' }))
    expect(nodes.id).toBe(source)
  })

  it('keeps IRIs absolute rather than relativizing them', async () => {
    const nodes = await jsonldParser(expanded)
    expect(JSON.stringify(nodes)).toContain(source)
  })

  it('refuses to fetch a remote context', async () => {
    await expect(jsonldParser({ '@context': 'https://schema.example/ctx', name: 'x' }))
      .rejects.toThrow()
  })

  it('uses a caller-supplied document loader when configured', async () => {
    const parser = jsonldParser.configure({
      documentLoader: async url => ({
        contextUrl: null,
        documentUrl: url,
        document: { '@context': { why: { '@id': `${OA}motivatedBy`, '@type': '@id' } } },
      }),
    })

    const nodes = await parser({
      '@context': 'https://schema.example/ctx',
      '@type': `${OA}Annotation`,
      why: `${OA}commenting`,
    })

    expect(purposeToken(nodes.motivation ?? nodes['oa:motivatedBy'] ?? nodes.motivatedBy)).toBe('commenting')
  })
})
