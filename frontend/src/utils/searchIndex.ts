import type {ColumnBlock} from './content'
import {DEFAULT_LOCALE, localizePath, type Locale} from './i18n'
import {bioParagraphs, getLeadersWithSeo} from './leadership'
import {getHomePage, getPages, type PageBlock, type PageSeo} from './page'
import {getPosts} from './posts'
import type {SearchEntry} from './search'

type Collected = {passages: string[]; keywords: string[]}

function clean(value: string) {
	return value.replace(/\s+/g, ' ').trim()
}

function isHidden(block: PageBlock | ColumnBlock) {
	const flags = 'style' in block ? block.style : block
	return (
		'showOnDesktop' in flags && !flags.showOnDesktop && !flags.showOnTablet && !flags.showOnMobile
	)
}

function collect(blocks: (PageBlock | ColumnBlock)[], out: Collected) {
	for (const block of blocks) {
		if (isHidden(block)) continue
		switch (block._type) {
			case 'hero':
				for (const slide of block.slides) {
					out.passages.push(slide.text)
					out.keywords.push(slide.heading, slide.navTitle, slide.navText, slide.featured?.title ?? '')
				}
				break
			case 'paragraph':
				out.passages.push(block.text)
				break
			case 'heading':
			case 'eyebrow':
				out.keywords.push(block.text)
				break
			case 'list':
				out.keywords.push(...block.items.map((item) => item.text))
				break
			case 'imageBlock':
				if (block.showCaption) out.keywords.push(block.image.caption)
				break
			case 'logoMarquee':
				out.keywords.push(...block.logos.map((logo) => logo.alt))
				break
			case 'featuredProduct':
				out.keywords.push(block.eyebrow, block.heading)
				for (const product of block.products) {
					out.keywords.push(product.title)
					out.passages.push(product.text)
				}
				break
			case 'productList':
				out.keywords.push(block.eyebrow, block.heading, ...block.items.map((item) => item.title))
				break
			case 'interactiveMap':
				out.passages.push(block.text)
				out.keywords.push(block.eyebrow, block.heading)
				for (const pin of block.pins) out.keywords.push(pin.title, ...pin.places)
				break
			case 'columns':
				collect(block.columns, out)
				break
			case 'section':
			case 'column':
			case 'maximumWidth':
				collect(block.blocks, out)
				break
			// Posts have their own results.
			case 'postGrid':
				out.keywords.push(block.eyebrow, block.heading)
				break
			// Leaders have their own results; buttons and form labels add noise.
			case 'leadershipGrid':
			case 'button':
			case 'buttons':
			case 'contactForm':
				break
		}
	}
}

function unique(values: string[]) {
	return [...new Set(values.map(clean).filter(Boolean))]
}

function entry(title: string, href: string, seo: PageSeo, collected: Collected): SearchEntry {
	// Skip the generated fallback titles, or every page would match "MIC".
	const customSeoTitle = seo.title === `${title} | MIC` || seo.title === 'MIC' ? '' : seo.title
	return {
		title,
		href,
		summary: clean(seo.description),
		passages: unique(collected.passages),
		keywords: unique([customSeoTitle, ...collected.keywords]),
	}
}

function pageEntry(title: string, href: string, seo: PageSeo, blocks: PageBlock[]) {
	const collected: Collected = {passages: [], keywords: []}
	collect(blocks, collected)
	return entry(title, href, seo, collected)
}

export async function getSearchIndex(locale: Locale = DEFAULT_LOCALE): Promise<SearchEntry[]> {
	const [home, pages, leaders, posts] = await Promise.all([
		getHomePage(locale),
		getPages(locale),
		getLeadersWithSeo(locale),
		getPosts(locale),
	])
	// Fallback copies are hidden from search engines but still searchable on the site.
	const listed = (seo: PageSeo) => !seo.noIndex || seo.fallback === true
	
	const seen = new Set<string>()
	const entries = [
		...(!listed(home.seo) ? [] : [pageEntry(home.title, '/', home.seo, home.blocks)]),
		...pages
			.filter((page) => listed(page.seo))
			.map((page) => pageEntry(page.title, `/${page.slug}`, page.seo, page.blocks)),
		...leaders
			.filter(({seo}) => listed(seo))
			.map(({leader, seo}) => {
				const [first = '', ...rest] = bioParagraphs(leader.bio)
				return entry(leader.name, leader.href, seo, {
					passages: [[leader.role, first].filter(Boolean).join(' – '), ...rest],
					keywords: [leader.role],
				})
			}),
		...posts
			.filter(({seo}) => listed(seo))
			.map(({post, seo}) =>
				entry(post.title, post.href, seo, {
					passages: [post.excerpt, ...post.paragraphs],
					keywords: [post.category?.title ?? ''],
				}),
			),
	]
	return entries
		.filter((item) => !seen.has(item.href) && seen.add(item.href))
		.map((item) => ({...item, href: localizePath(item.href, locale)}))
}
