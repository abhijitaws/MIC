import {safeLink} from './content'
import {optimizeImage} from './image'

type RawSpan = {text?: unknown; marks?: unknown}
type RawMark = {_key?: unknown; _type?: unknown; href?: unknown; openInNewTab?: unknown}
export type RawRichBlock = {
	_type?: unknown
	style?: unknown
	listItem?: unknown
	level?: unknown
	children?: RawSpan[] | null
	markDefs?: RawMark[] | null
	url?: unknown
	alt?: unknown
	caption?: unknown
}

const styles = ['h2', 'h3', 'h4', 'blockquote']

function escapeHtml(value: string) {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
}

function str(value: unknown) {
	return typeof value === 'string' ? value : ''
}

export function richTextParagraphs(blocks: RawRichBlock[] | null | undefined) {
	return (blocks ?? []).flatMap((block) => {
		const value = (block.children ?? []).map((child) => str(child.text)).join('').trim()
		return value ? [value] : []
	})
}

function inline(block: RawRichBlock) {
	return (block.children ?? [])
		.map((child) => {
			let html = escapeHtml(str(child.text)).replace(/\n/g, '<br>')
			if (!html) return ''
			for (const mark of Array.isArray(child.marks) ? child.marks : []) {
				if (mark === 'strong') html = `<strong>${html}</strong>`
				else if (mark === 'em') html = `<em>${html}</em>`
				else {
					const def = block.markDefs?.find((item) => item._key === mark && item._type === 'link')
					const href = safeLink(def?.href)
					if (!href) continue
					const target = def?.openInNewTab === true ? ' target="_blank" rel="noopener noreferrer"' : ''
					html = `<a href="${escapeHtml(href)}"${target}>${html}</a>`
				}
			}
			return html
		})
		.join('')
}

function figure(block: RawRichBlock) {
	const url = str(block.url)
	if (!url) return ''
	const image = optimizeImage(url, 1600)
	const srcset = image.srcset
		? ` srcset="${escapeHtml(image.srcset)}" sizes="(max-width: 880px) 100vw, 800px"`
		: ''
	const size = image.width && image.height ? ` width="${image.width}" height="${image.height}"` : ''
	const caption = str(block.caption).trim()
	return `<figure><img src="${escapeHtml(image.src)}"${srcset}${size} alt="${escapeHtml(str(block.alt))}" loading="lazy" decoding="async">${
		caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ''
	}</figure>`
}

export function richTextHtml(blocks: RawRichBlock[] | null | undefined) {
	let html = ''
	const open: string[] = []
	const close = (depth: number) => {
		while (open.length > depth) html += `</li></${open.pop()}>`
	}

	for (const block of blocks ?? []) {
		const list = block.listItem === 'bullet' ? 'ul' : block.listItem === 'number' ? 'ol' : ''
		if (list) {
			const depth = Math.min(Math.max(Number(block.level) || 1, 1), open.length + 1)
			close(depth)
			if (open.length === depth && open[depth - 1] !== list) close(depth - 1)
			if (open.length === depth) html += '</li><li>'
			else {
				open.push(list)
				html += `<${list}><li>`
			}
			html += inline(block)
			continue
		}
		close(0)
		if (block._type === 'image') {
			html += figure(block)
			continue
		}
		if (block._type !== 'block') continue
		const content = inline(block)
		const tag = styles.includes(str(block.style)) ? str(block.style) : 'p'
		if (content.trim()) html += `<${tag}>${content}</${tag}>`
		else if (tag === 'p') html += '<p class="is-spacer" aria-hidden="true"></p>'
	}
	close(0)
	return html
}
