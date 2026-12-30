import {TEXT_FIELDS, TEXT_LIST_FIELDS} from './config.ts'

export type Obj = Record<string, any>
export type Segment = string | {_key: string}

// What the last automatic run saw in English and what it wrote.
export type Snapshot = {source: Obj; output: Obj}

// Marks a value that an editor wrote, so later runs keep treating it as theirs.
const MANUAL = {__manual: true}

export const isObj = (value: unknown): value is Obj =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

const isManual = (value: unknown) => isObj(value) && value.__manual === true

function canonical(value: any): any {
  if (Array.isArray(value)) return value.map(canonical)
  if (!isObj(value)) return value
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .filter((key) => value[key] !== undefined)
      .map((key) => [key, canonical(value[key])]),
  )
}

export const same = (a: unknown, b: unknown) =>
  JSON.stringify(canonical(a)) === JSON.stringify(canonical(b))

export function contentOf(doc: Obj): Obj {
  return Object.fromEntries(
    Object.entries(doc).filter(([key]) => !key.startsWith('_') && key !== 'language'),
  )
}

const hasWords = (value: unknown) =>
  typeof value === 'string' &&
  /\p{L}{2}/u.test(value.replace(/\S+@\S+|https?:\/\/\S+/g, ''))

const isBlock = (value: unknown): value is Obj => isObj(value) && value._type === 'block'

const blockText = (block: Obj) =>
  (block.children ?? []).map((child: Obj) => child.text ?? '').join('')

const isKeyed = (value: unknown): value is Obj[] =>
  Array.isArray(value) && value.length > 0 && value.every((item) => isObj(item) && item._key)

const isAtomic = (value: Obj) =>
  typeof value._ref === 'string' ||
  value._type === 'slug' ||
  value._type === 'sanity.imageCrop' ||
  value._type === 'sanity.imageHotspot'

type Mode = 'new' | 'update' | 'adopt'

export type MergeInput = {
  next: Obj
  current?: Obj
  snapshot?: Snapshot
  // Returns the machine translation for a path, or undefined while planning.
  fresh?: (path: Segment[]) => any
}

/**
 * Builds the translated content from the English content.
 * Values an editor changed by hand are kept. Unchanged English text keeps its
 * existing translation. Everything else follows the English document.
 */
export function merge({next, current, snapshot, fresh}: MergeInput) {
  const mode: Mode = !current ? 'new' : snapshot ? 'update' : 'adopt'
  const needed: Segment[][] = []

  type Result = {value: any; output: any}

  const edited = (prev: any, cur: any) =>
    mode === 'adopt' ? cur !== undefined : mode === 'update' && (isManual(prev) || !same(prev, cur))

  const keep = (prev: any, cur: any): Result => ({
    value: cur,
    output: mode === 'update' && prev !== undefined ? prev : MANUAL,
  })

  const leaf = (field: string, path: Segment[], src: any, base: any, prev: any, cur: any): Result => {
    if (edited(prev, cur)) return keep(prev, cur)

    const translatable = isBlock(src)
      ? hasWords(blockText(src))
      : Array.isArray(src)
        ? TEXT_LIST_FIELDS.has(field) && src.some(hasWords)
        : TEXT_FIELDS.has(field) && hasWords(src)

    if (!translatable) return {value: src, output: src}
    if (mode === 'update' && cur !== undefined && same(src, base)) return {value: cur, output: cur}

    needed.push(path)
    const value = accept(src, fresh?.(path))
    return {value, output: value}
  }

  const walk = (field: string, path: Segment[], src: any, base: any, prev: any, cur: any): Result => {
    if (isObj(src) && !isBlock(src) && !isAtomic(src)) {
      if (isManual(prev) || (mode === 'update' && isObj(prev) && !isObj(cur))) return keep(prev, cur)
      const value: Obj = {}
      const output: Obj = {}
      const b = isObj(base) ? base : {}
      const p = isObj(prev) ? prev : {}
      const c = isObj(cur) ? cur : {}
      for (const key of new Set([...Object.keys(src), ...Object.keys(p), ...Object.keys(c)])) {
        const result =
          src[key] === undefined
            ? removed(b[key], p[key], c[key])
            : walk(key, [...path, key], src[key], b[key], p[key], c[key])
        if (result.value !== undefined) value[key] = result.value
        if (result.output !== undefined) output[key] = result.output
      }
      return {value, output}
    }

    if (isKeyed(src) || (Array.isArray(src) && !src.length && (isKeyed(prev) || isKeyed(cur)))) {
      if (isManual(prev) || (mode === 'update' && isKeyed(prev) && !Array.isArray(cur)))
        return keep(prev, cur)
      const index = (list: any) =>
        new Map<string, Obj>((Array.isArray(list) ? list : []).map((item: Obj) => [item?._key, item]))
      const b = index(base)
      const p = index(prev)
      const c = index(cur)
      const s = index(src)
      const value: Obj[] = []
      const output: Obj[] = []
      for (const item of src as Obj[]) {
        const key = item._key
        const result = walk(field, [...path, {_key: key}], item, b.get(key), p.get(key), c.get(key))
        if (result.value !== undefined) value.push(result.value)
        if (result.output !== undefined) output.push({...result.output, _key: key})
      }
      // Keep items an editor added to this translation, after the item they followed.
      let anchor = -1
      for (const [key, item] of c) {
        if (s.has(key)) {
          const at = value.findIndex((entry) => entry._key === key)
          if (at >= 0) anchor = at
          continue
        }
        const result = removed(b.get(key), p.get(key), item)
        if (result.value !== undefined) value.splice(++anchor, 0, result.value)
        if (result.output !== undefined) output.push({...result.output, _key: key})
      }
      return {value, output}
    }

    return leaf(field, path, src, base, prev, cur)
  }

  // A value that is absent from the English document.
  const removed = (base: any, prev: any, cur: any): Result => {
    if (cur === undefined || mode === 'new') return {value: undefined, output: undefined}
    // English dropped it, so the translation drops it too.
    if (base !== undefined) return {value: undefined, output: undefined}
    if (isManual(prev) || prev === undefined) return {value: cur, output: MANUAL}
    return {value: undefined, output: undefined}
  }

  const result = walk('', [], next, snapshot?.source, snapshot?.output, current)
  return {
    content: result.value as Obj,
    snapshot: {source: next, output: result.output as Obj} satisfies Snapshot,
    needed,
  }
}

// Falls back to English when the translator returns something unusable.
function accept(src: any, value: any): any {
  if (isBlock(src)) {
    if (!isBlock(value) || !Array.isArray(value.children) || !blockText(value).trim()) return src
    return {...value, _key: src._key, markDefs: value.markDefs ?? src.markDefs ?? []}
  }
  if (Array.isArray(src)) {
    if (!Array.isArray(value) || value.length !== src.length) return src
    return src.map((item, i) => accept(item, value[i]))
  }
  return typeof value === 'string' && value.trim() ? value : src
}

// Looks up a path in the translated document. The translator may re-key
// Portable Text blocks, so those fall back to their position in English.
export function reader(source: Obj, translated: Obj) {
  return (path: Segment[]) => {
    let a: any = source
    let b: any = translated
    for (const segment of path) {
      if (typeof segment === 'string') {
        a = a?.[segment]
        b = b?.[segment]
        continue
      }
      if (!Array.isArray(a) || !Array.isArray(b)) return undefined
      const at = a.findIndex((item) => item?._key === segment._key)
      const found = b.find((item) => item?._key === segment._key)
      const fallback = isBlock(a[at]) && a.length === b.length ? b[at] : undefined
      a = a[at]
      b = found ?? fallback
    }
    return b
  }
}

// Groups paths into translator requests. The API reaches at most 12 levels deep.
const MAX_DEPTH = 12
const reach = (path: Segment[]) => path.length + 3

export function planTargets(paths: Segment[][]) {
  const shallow = new Set<string>()
  const deep = new Map<string, Segment[]>()
  for (const path of paths) {
    if (reach(path) <= MAX_DEPTH) {
      shallow.add(path[0] as string)
      continue
    }
    let cut = path.length - 6
    // Root the request at an object.
    while (cut > 1 && typeof path[cut - 1] === 'string') cut--
    const root = path.slice(0, cut)
    deep.set(JSON.stringify(root), root)
  }
  return {shallow: [...shallow], deep: [...deep.values()]}
}
