export type SearchEntry = {
	title: string
	href: string
	summary: string
	passages: string[]
	keywords: string[]
}

export type SearchResult = {
	title: string
	href: string
	excerpt: string
}

export type Segment = {text: string; match: boolean}

const EXCERPT_LENGTH = 280
const wordChar = /[\p{L}\p{N}]/u

// Keeps one output character per input character so match offsets stay valid.
function fold(value: string) {
	let out = ''
	for (const char of value) {
		const folded = char.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[‘’]/g, "'")
		out += folded.length === char.length ? folded : char
	}
	return out
}

export function searchTerms(query: string) {
	const terms = fold(query)
		.split(/\s+/)
		.map((term) => term.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
		.filter(Boolean)
	return [...new Set(terms)]
}

function findAll(folded: string, term: string) {
	const hits: number[] = []
	let at = folded.indexOf(term)
	while (at !== -1) {
		if (at === 0 || !wordChar.test(folded[at - 1])) hits.push(at)
		at = folded.indexOf(term, at + 1)
	}
	return hits
}

function firstHit(text: string, terms: string[]) {
	const folded = fold(text)
	const hits = terms.flatMap((term) => findAll(folded, term).slice(0, 1))
	return hits.length ? Math.min(...hits) : -1
}

function excerptFrom(text: string, hit: number) {
	if (text.length <= EXCERPT_LENGTH) return text
	let start = 0
	if (hit > EXCERPT_LENGTH - 80) {
		const space = text.indexOf(' ', hit - 60)
		start = space === -1 ? hit - 60 : space + 1
	}
	let end = Math.min(text.length, start + EXCERPT_LENGTH)
	if (end < text.length) {
		const space = text.lastIndexOf(' ', end)
		if (space > start) end = space
	}
	const body = text.slice(start, end).replace(/[\s,;:.–-]+$/, '')
	return `${start > 0 ? '…' : ''}${end < text.length ? `${body}…` : text.slice(start)}`
}

function excerptFor(entry: SearchEntry, terms: string[]) {
	const candidates = [entry.summary, ...entry.passages].filter(Boolean)
	for (const text of candidates) {
		const hit = firstHit(text, terms)
		if (hit !== -1) return excerptFrom(text, hit)
	}
	return candidates[0] ? excerptFrom(candidates[0], 0) : ''
}

export function searchEntries(entries: SearchEntry[], query: string): SearchResult[] {
	const terms = searchTerms(query)
	if (!terms.length) return []
	const phrase = terms.join(' ')

	return entries
		.map((entry, index) => {
			const title = fold(entry.title)
			const keywords = fold(entry.keywords.join('\n'))
			const body = fold([entry.summary, ...entry.passages].join('\n'))
			let score = 0
			for (const term of terms) {
				const inTitle = findAll(title, term).length
				const inKeywords = findAll(keywords, term).length
				const inBody = findAll(body, term).length
				if (!inTitle && !inKeywords && !inBody) return null
				score += (inTitle ? 20 : 0) + (inKeywords ? 6 : 0) + Math.min(inBody, 5)
			}
			if (title === phrase) score += 50
			else if (findAll(title, phrase).length) score += 15
			else if (findAll(`${keywords}\n${body}`, phrase).length) score += 5
			return {entry, score, index}
		})
		.filter((item) => item !== null)
		.sort((a, b) => b.score - a.score || a.index - b.index)
		.map(({entry}) => ({title: entry.title, href: entry.href, excerpt: excerptFor(entry, terms)}))
}

export function highlight(text: string, terms: string[]): Segment[] {
	const folded = fold(text)
	const marked = new Array<boolean>(text.length).fill(false)
	for (const term of terms) {
		for (const at of findAll(folded, term)) marked.fill(true, at, at + term.length)
	}
	const segments: Segment[] = []
	for (let i = 0; i < text.length; i++) {
		const last = segments[segments.length - 1]
		if (last && last.match === marked[i]) last.text += text[i]
		else segments.push({text: text[i], match: marked[i]})
	}
	return segments
}
