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

import jsonld from 'jsonld'
import { WEB_ANNOTATION_CONTEXT_DOCUMENT } from './contexts/anno.js'
import { WEB_ANNOTATION_CONTEXT } from './jsonld.js'
import type { JSONLDNode, JSONLDParser } from './parse.js'

const CONTEXT_IRIS = [
  'http://www.w3.org/ns/anno.jsonld',
  'https://www.w3.org/ns/anno.jsonld',
]

export type DocumentLoader = (url: string) => Promise<{
  contextUrl: string | null
  document: unknown
  documentUrl: string
}>

/** Serves the embedded Web Annotation context and nothing else, so parsing never reaches the network. */
function embeddedContextLoader(fallback?: DocumentLoader): DocumentLoader {
  return async (url: string) => {
    if (CONTEXT_IRIS.includes(url)) {
      return { contextUrl: null, document: WEB_ANNOTATION_CONTEXT_DOCUMENT, documentUrl: url }
    }
    if (fallback) return fallback(url)
    throw new Error(
      `Refusing to fetch the remote context ${url}; pass a documentLoader to jsonldParser.configure() to allow it`)
  }
}

function hasWebAnnotationContext(context: unknown): boolean {
  if (typeof context === 'string') return CONTEXT_IRIS.includes(context)
  if (Array.isArray(context)) return context.some(hasWebAnnotationContext)
  return false
}

// Expanded form names every property by absolute IRI and carries no context.
// A document with only some IRI keys is a compacted one the library already
// reads, so compacting it would rename terms the caller asked about by name.
function looksExpanded(document: unknown): boolean {
  const nodes = Array.isArray(document) ? document : [document]
  return nodes.some(node => {
    if (node === null || typeof node !== 'object') return false
    const keys = Object.keys(node as object)
    if (keys.length === 0) return false
    if ((node as JSONLDNode)['@context'] !== undefined) return false
    return keys.every(key => key.startsWith('@') || key.includes('://'))
  })
}

// A document the library reads as-is: short terms, no foreign context to resolve.
function readableAsIs(document: unknown): boolean {
  const nodes = Array.isArray(document) ? document : [document]
  return nodes.every(node => {
    if (node === null || typeof node !== 'object') return false
    const context = (node as JSONLDNode)['@context']
    return context === undefined || hasWebAnnotationContext(context)
  })
}

function toDocument(input: unknown): unknown {
  return typeof input === 'string' ? JSON.parse(input) : input
}

function makeParser(options?: { documentLoader?: DocumentLoader }): JSONLDParser {
  const documentLoader = embeddedContextLoader(options?.documentLoader)

  return async (input: unknown) => {
    const document = toDocument(input)

    if (!looksExpanded(document) && readableAsIs(document)) {
      return document as JSONLDNode
    }

    const compacted = await jsonld.compact(
      document as jsonld.JsonLdDocument,
      WEB_ANNOTATION_CONTEXT_DOCUMENT['@context'] as jsonld.ContextDefinition,
      // compactToRelative would rewrite absolute IRIs against the base, and callers compare IRIs
      { documentLoader, compactToRelative: false } as jsonld.Options.Compact)

    return { ...compacted, '@context': WEB_ANNOTATION_CONTEXT } as JSONLDNode
  }
}

/** The default JSONLDParser. Normalizes expanded form, aliased terms, and foreign contexts into Web Annotation terms. */
export const jsonldParser: JSONLDParser & {
  configure: (options: { documentLoader?: DocumentLoader }) => JSONLDParser
} = Object.assign(makeParser(), { configure: makeParser })
