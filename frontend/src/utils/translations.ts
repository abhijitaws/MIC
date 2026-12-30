import {defineQuery} from 'groq'
import {sanityClient} from 'sanity:client'
import {DEFAULT_LOCALE, LOCALES, localeFrom, localeSegment, localizePath, type Locale} from './i18n'

// Reuse fetches while prerendering. In dev every request reads fresh content.
export function cached<T>(load: (key: string) => Promise<T>) {
	const store = new Map<string, Promise<T>>()
	return (key = '') => {
		if (!import.meta.env.PROD) return load(key)
		let hit = store.get(key)
		if (!hit) {
			hit = load(key)
			store.set(key, hit)
		}
		return hit
	}
}

const INDEX_QUERY = defineQuery(`{
  "docs": *[_type in ["page", "post", "leader", "leadership"]]{
    _id,
    _type,
    title,
    "language": coalesce(language, "en"),
    "slug": slug.current
  },
  "groups": *[_type == "translation.metadata"]{"ids": translations[].value._ref}
}`)

type Kind = 'page' | 'post' | 'leader'
type Doc = {_id: string; _type: string; title?: string | null; language: string; slug?: string | null}

export type TranslationIndex = {
	docs: Map<string, Doc>
	groupOf: Map<string, string>
	groups: Map<string, Doc[]>
}

export function singletonId(base: string, locale: Locale) {
	return locale === DEFAULT_LOCALE ? base : `${base}-${localeSegment(locale)}`
}

export function singletonIds(base: string, locale: Locale) {
	return [...new Set([singletonId(base, locale), base])]
}

export function allSingletonIds(base: string) {
	return LOCALES.map((locale) => singletonId(base, locale))
}

export function pickSingleton<T extends {_id?: unknown}>(docs: T[] | null | undefined, base: string, locale: Locale) {
	const list = docs ?? []
	return list.find((doc) => doc._id === singletonId(base, locale)) ?? list.find((doc) => doc._id === base) ?? null
}

function kindOf(doc: Doc): Kind {
	return doc._type === 'page' || doc._type === 'post' ? doc._type : 'leader'
}

function pathOf(doc: Doc) {
	if (allSingletonIds('home').includes(doc._id)) return '/'
	if (allSingletonIds('notFound').includes(doc._id)) return ''
	const kind = kindOf(doc)
	if (kind === 'page') {
		const slug = (doc.slug || doc.title || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
		return slug ? `/${slug}` : ''
	}
	if (!doc.slug) return ''
	return kind === 'post' ? `/news/${doc.slug}` : `/leadership/${doc.slug}`
}

const loadIndex = cached(async (): Promise<TranslationIndex> => {
	const raw = (await sanityClient.fetch(INDEX_QUERY)) as {
		docs: Doc[] | null
		groups: {ids: (string | null)[] | null}[] | null
	}
	const docs = new Map((raw.docs ?? []).map((doc) => [doc._id, doc]))
	const groupOf = new Map<string, string>()
	const groups = new Map<string, Doc[]>()

	const add = (members: Doc[]) => {
		const key = (members.find((doc) => doc.language === DEFAULT_LOCALE) ?? members[0])._id
		groups.set(key, members)
		for (const doc of members) groupOf.set(doc._id, key)
	}
	for (const group of raw.groups ?? []) {
		const members = (group.ids ?? []).flatMap((id) => (id && docs.has(id) && !groupOf.has(id) ? [docs.get(id)!] : []))
		if (members.length) add(members)
	}
	// Unlinked documents that share a path are treated as versions of each other.
	const loose = new Map<string, Doc[]>()
	for (const doc of docs.values()) {
		if (groupOf.has(doc._id)) continue
		const key = pathOf(doc) || doc._id
		loose.set(key, [...(loose.get(key) ?? []), doc])
	}
	for (const members of loose.values()) {
		const languages = new Set(members.map((doc) => doc.language))
		if (languages.size === members.length) add(members)
		else for (const doc of members) add([doc])
	}
	return {docs, groupOf, groups}
})

export function getTranslationIndex() {
	return loadIndex()
}

// The document that represents this group in a locale: its translation, or the English original.
function resolve(index: TranslationIndex, id: string, locale: Locale): Doc | null {
	const members = index.groups.get(index.groupOf.get(id) ?? '') ?? []
	return (
		members.find((doc) => doc.language === locale) ??
		members.find((doc) => doc.language === DEFAULT_LOCALE) ??
		null
	)
}

export function isFallback(language: unknown, locale: Locale) {
	return localeFrom(language) !== locale
}

// Keeps one version of each document for the locale, preserving order.
export function selectForLocale<T extends {_id?: unknown}>(items: T[] | null | undefined, index: TranslationIndex, locale: Locale): T[] {
	const chosen = (items ?? []).filter(
		(item) => typeof item?._id === 'string' && resolve(index, item._id, locale)?._id === item._id,
	)
	// A real translation wins over a fallback that happens to use the same path.
	const taken = new Set<string>()
	for (const item of chosen) {
		const doc = index.docs.get(item._id as string)!
		if (doc.language === locale) taken.add(pathOf(doc))
	}
	return chosen.filter((item) => {
		const doc = index.docs.get(item._id as string)!
		return doc.language === locale || !taken.has(pathOf(doc))
	})
}

export function languagesToFetch(locale: Locale) {
	return [...new Set<string>([locale, DEFAULT_LOCALE])]
}

export type Alternates = Partial<Record<Locale, string>>

// Where the language switcher should go from this page.
export function alternatesFor(index: TranslationIndex, id: string | undefined, path: string): Alternates {
	const out: Alternates = {}
	for (const locale of LOCALES) {
		if (id && index.groupOf.has(id)) {
			const target = resolve(index, id, locale)
			out[locale] = localizePath((target && pathOf(target)) || '/', locale)
		} else {
			out[locale] = localizePath(path, locale)
		}
	}
	return out
}

// Locales that have a real translation of this document.
export function translatedAlternates(index: TranslationIndex, id: string | undefined): Alternates {
	const out: Alternates = {}
	for (const doc of index.groups.get(index.groupOf.get(id ?? '') ?? '') ?? []) {
		const path = pathOf(doc)
		const locale = LOCALES.find((item) => item === doc.language)
		if (path && locale) out[locale] = localizePath(path, locale)
	}
	return out
}

// Maps an internal path written in any language to the matching path in `locale`.
export function linkMapper(index: TranslationIndex, locale: Locale) {
	const byPath = new Map<string, string>()
	for (const doc of index.docs.values()) {
		const path = pathOf(doc)
		if (!path || path === '/') continue
		if (!byPath.has(path) || doc.language === DEFAULT_LOCALE) byPath.set(path, doc._id)
	}
	return (href: string) => {
		if (!href.startsWith('/') || href.startsWith('//')) return href
		const [, pathname, suffix] = href.match(/^([^?#]*)(.*)$/)!
		if (/\.[a-z0-9]+$/i.test(pathname) || /^\/(_astro|sanity-test)(\/|$)/.test(pathname)) return href
		const first = pathname.split('/')[1]?.toLowerCase()
		if (first && LOCALES.some((item) => item !== DEFAULT_LOCALE && localeSegment(item) === first)) return href
		const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
		const id = byPath.get(clean)
		const target = id ? resolve(index, id, locale) : null
		return localizePath(`${(target && pathOf(target)) || pathname}${suffix}`, locale)
	}
}

type Raw = Record<string, any>

export type LocaleContent = {
	locale: Locale
	index: TranslationIndex
	leaders: Map<string, Raw>
	posts: Map<string, Raw>
	categories: Map<string, string>
}

export function localizePost<T extends Raw>(post: T, content: LocaleContent): T {
	const category = post.category
	const title = category?._id ? content.categories.get(category._id) : undefined
	return {
		...post,
		locale: content.locale,
		category: title ? {...category, title} : category,
	}
}

// Swaps referenced posts and leaders inside a page builder for their versions in this locale.
export function localizeBlocks<T>(blocks: T, content: LocaleContent): T {
	if (content.locale === DEFAULT_LOCALE) return blocks
	const swap = (item: Raw | null | undefined, pool: Map<string, Raw>) => {
		if (!item?._id) return null
		const target = resolve(content.index, item._id, content.locale)
		return target ? (pool.get(target._id) ?? null) : null
	}
	const swapAll = (items: Raw[], pool: Map<string, Raw>) => {
		const seen = new Set<string>()
		return items.flatMap((item) => {
			const next = swap(item, pool)
			if (!next || seen.has(next._id)) return []
			seen.add(next._id)
			return [next]
		})
	}
	const walk = (value: any): any => {
		if (Array.isArray(value)) return value.map(walk)
		if (!value || typeof value !== 'object') return value
		const out: Raw = {}
		for (const [key, child] of Object.entries(value)) out[key] = walk(child)
		out.locale = content.locale
		if (out._type === 'leadershipGrid' && Array.isArray(value.leaders)) {
			out.leaders = swapAll(value.leaders, content.leaders)
		}
		if (out._type === 'postGrid') {
			out.posts = swapAll(value.posts ?? [], content.posts)
			out.featuredPost = swap(value.featuredPost, content.posts)
		}
		return out
	}
	return walk(blocks)
}
