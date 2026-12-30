import {randomUUID} from 'node:crypto'
import type {SanityClient} from '@sanity/client'
import {
  ALL_TYPES,
  PROTECTED_PHRASES,
  SCHEMA_ID,
  SINGLETON_IDS,
  SOURCE_LANGUAGE,
  STYLE_GUIDE,
  TARGET_LANGUAGES,
  type TargetLanguage,
} from './config.ts'
import {contentOf, merge, planTargets, reader, same, type Obj, type Segment, type Snapshot} from './merge.ts'

type State = Record<string, {id: string; snapshot: Snapshot}>
type Options = {dryRun?: boolean; languages?: string[]}

const key = () => randomUUID().replace(/-/g, '').slice(0, 12)
const draftOf = (id: string) => `drafts.${id}`
// The dot keeps this bookkeeping document private.
const stateId = (id: string) => `autoTranslate.${id}`

export const SOURCE_FILTER = `_type in ${JSON.stringify(ALL_TYPES)} && coalesce(language, "en") == "en"`

async function translate(client: SanityClient, source: Obj, language: TargetLanguage, paths: Segment[][]) {
  const agent = client.withConfig({apiVersion: 'vX', timeout: 300000})
  const request = (target: Obj) =>
    agent.agent.action.translate({
      schemaId: SCHEMA_ID,
      documentId: source._id,
      fromLanguage: SOURCE_LANGUAGE,
      toLanguage: {id: language.id, title: language.title},
      styleGuide: `${STYLE_GUIDE} ${language.style}`,
      protectedPhrases: PROTECTED_PHRASES,
      conditionalPaths: {defaultHidden: false},
      target: {...target, maxPathDepth: 12},
      // Read the published English version and never write through the translator.
      forcePublishedWrite: true,
      noWrite: true,
    }) as Promise<Obj>

  const {shallow, deep} = planTargets(paths)
  const [top, ...nested] = await Promise.all([
    shallow.length ? request({include: shallow}) : Promise.resolve({}),
    ...deep.map((path) => request({path})),
  ])
  const readTop = reader(source, top)
  const readNested = deep.map((root, i) => ({
    prefix: JSON.stringify(root).slice(0, -1),
    read: reader(source, nested[i]),
  }))
  return (path: Segment[]) => {
    const id = JSON.stringify(path)
    return (readNested.find(({prefix}) => id.startsWith(`${prefix},`))?.read ?? readTop)(path)
  }
}

async function getDocs(client: SanityClient, ids: string[]) {
  const docs = ids.length ? await client.getDocuments(ids) : []
  return new Map(docs.flatMap((doc) => (doc ? [[doc._id, doc as Obj] as const] : [])))
}

async function build(
  client: SanityClient,
  source: Obj,
  language: TargetLanguage,
  next: Obj,
  versions: (Obj | undefined)[],
  snapshot: Snapshot | undefined,
) {
  const inputs = versions.map((current) => ({next, current, snapshot}))
  const needed = new Map(inputs.flatMap((input) => merge(input).needed).map((p) => [JSON.stringify(p), p]))
  const fresh = needed.size ? await translate(client, source, language, [...needed.values()]) : undefined
  return {results: inputs.map((input) => merge({...input, fresh})), translated: needed.size}
}

const reference = (language: string, id: string) => ({
  _key: key(),
  _type: 'internationalizedArrayReferenceValue',
  language,
  value: {_type: 'reference', _ref: id, _weak: true},
})

async function syncOnce(client: SanityClient, id: string, options: Options) {
  const loaded = await getDocs(client, [id, stateId(id)])
  const source = loaded.get(id)
  if (!source || !ALL_TYPES.includes(source._type)) return `${id}: skipped`
  if ((source.language || 'en') !== 'en') return `${id}: skipped, not English`

  const stateDoc = loaded.get(stateId(id))
  const state: State = stateDoc ? JSON.parse(stateDoc.state) : {}
  const languages = TARGET_LANGUAGES.filter((l) => !options.languages || options.languages.includes(l.id))
  const tx = client.transaction()
  const report: string[] = []
  let writes = 0

  const guard = (doc: Obj) => tx.patch(doc._id, (p) => p.ifRevisionId(doc._rev).setIfMissing({_type: doc._type}))
  const write = (doc: Obj, existing?: Obj) => {
    if (existing) {
      guard(existing)
      tx.createOrReplace({...doc, _createdAt: existing._createdAt} as any)
    } else tx.create(doc as any)
    writes++
  }

  if (source._type === 'category') {
    const next = {title: source.title}
    const docs = await getDocs(client, [draftOf(id)])
    const versions = [source, docs.get(draftOf(id))].filter((doc): doc is Obj => Boolean(doc))
    const entry = (doc: Obj, language: string) =>
      (doc.translations ?? []).find((item: Obj) => item.language === language)

    const outcomes = await Promise.all(
      languages.map(async (language) => {
        const snapshot = state[language.id]?.snapshot
        const currents = versions.map((doc) => {
          const value = entry(doc, language.id)?.value
          return value || snapshot ? (value ? {title: value} : {}) : undefined
        })
        return {language, ...(await build(client, source, language, next, currents, snapshot))}
      }),
    )

    versions.forEach((doc, i) => {
      const list: Obj[] = [...(doc.translations ?? [])]
      for (const {language, results} of outcomes) {
        const value = results[i].content.title
        if (!value) continue
        const at = list.findIndex((item) => item.language === language.id)
        if (at >= 0) list[at] = {...list[at], value}
        else list.push({_key: key(), _type: 'internationalizedArrayStringValue', language: language.id, value})
      }
      if (!same(list, doc.translations ?? [])) {
        tx.patch(doc._id, (p) => p.ifRevisionId(doc._rev).set({translations: list}))
        writes++
      }
    })
    for (const {language, results, translated} of outcomes) {
      state[language.id] = {id, snapshot: results[0].snapshot}
      report.push(`${language.id}=${results[0].content.title ?? ''}${translated ? '' : ' (unchanged)'}`)
    }
  } else {
    const next = contentOf(source)
    const singleton = SINGLETON_IDS.includes(id)
    const metadata: Obj | null = singleton
      ? null
      : await client.fetch(`*[_type == "translation.metadata" && references($id)][0]`, {id})
    const links: Obj[] = [...(metadata?.translations ?? [])]

    const known = (language: string): string | undefined => {
      if (singleton) return `${id}-${language.toLowerCase()}`
      return links.find((link) => link.language === language)?.value?._ref ?? state[language]?.id
    }
    const ids = languages.map((l) => known(l.id)).filter((x): x is string => Boolean(x))
    const docs = await getDocs(client, ids.flatMap((x) => [x, draftOf(x)]))

    const outcomes = await Promise.all(
      languages.map(async (language) => {
        const targetId = known(language.id) ?? randomUUID()
        const existing = [docs.get(targetId), docs.get(draftOf(targetId))].filter((d): d is Obj => Boolean(d))
        const saved = state[language.id]
        const snapshot = saved?.id === targetId ? saved.snapshot : undefined
        const currents = existing.length ? existing.map(contentOf) : [undefined]
        const built = await build(client, source, language, next, currents, snapshot)
        return {language, targetId, existing, ...built}
      }),
    )

    for (const {language, targetId, existing, results, translated} of outcomes) {
      results.forEach((result, i) => {
        const before = existing[i]
        if (before && same(contentOf(before), result.content) && before.language === language.id) return
        write({...result.content, _id: before?._id ?? targetId, _type: source._type, language: language.id}, before)
      })
      if (!singleton && !links.some((link) => link.language === language.id))
        links.push(reference(language.id, targetId))
      state[language.id] = {id: targetId, snapshot: results[0].snapshot}
      const sample = results[0].content.title ?? results[0].content.role ?? ''
      report.push(`${language.id}: ${translated} fields translated${sample ? ` (${sample})` : ''}`)
    }

    if (!singleton) {
      if (!links.some((link) => link.value?._ref === id)) links.unshift(reference('en', id))
      if (!metadata)
        write({_id: randomUUID(), _type: 'translation.metadata', schemaTypes: [source._type], translations: links})
      else if (!same(links, metadata.translations)) {
        tx.patch(metadata._id, (p) => p.ifRevisionId(metadata._rev).set({translations: links}))
        writes++
      }
    }
  }

  const serialized = JSON.stringify(state)
  const summary = `${source._type} ${id} -> ${report.join('; ')}`
  if (options.dryRun) return `[dry run] ${summary}`
  if (!writes && serialized === stateDoc?.state) return `${summary} (up to date)`

  // If English changed while translating, the newer event takes over.
  const latest = await client.getDocument(id)
  if (latest?._rev !== source._rev) throw Object.assign(new Error('Source changed'), {statusCode: 409})

  write({_id: stateId(id), _type: 'autoTranslate.state', state: serialized}, stateDoc)
  await tx.commit({visibility: 'sync'})
  return summary
}

export async function syncDocument(client: SanityClient, id: string, options: Options = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await syncOnce(client, id, options)
    } catch (error: any) {
      const status = error?.statusCode
      if (attempt >= 3 || ![409, 429, 500, 502, 503, 504].includes(status)) throw error
      await new Promise((resolve) => setTimeout(resolve, attempt * 5000))
    }
  }
}
