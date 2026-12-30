const WIDTHS = [480, 640, 768, 960, 1200, 1440, 1600, 1920, 2160]

export const FULL_BLEED_SIZES = '(max-width: 767px) 200vw, 100vw'
export const POST_FEATURED_SIZES = '(max-width: 767px) 100vw, (max-width: 1440px) 45vw, 643px'
export const CONTENT_IMAGE_SIZES = '(max-width: 767px) 100vw, (max-width: 1360px) 92vw, 1360px'

export type OptimizedImage = {
	src: string
	srcset?: string
	width: number | null
	height: number | null
}

export type LcpImage = {
	url: string
	sizes: string
	src: string
	srcset?: string
}

type LcpNode = {
	_type?: string
	imageUrl?: string
	image?: {url?: string} | null
	backgroundImage?: {url?: string} | null
	slides?: {imageUrl?: string}[]
	products?: {imageUrl?: string}[]
	leaders?: {imageUrl?: string}[]
	featured?: {imageUrl?: string} | null
	blocks?: LcpNode[]
	columns?: {blocks?: LcpNode[]}[]
}

export function isOptimizableSanityUrl(url: string) {
	return /^https:\/\/cdn\.sanity\.io\/images\//.test(url) && !/\.svg(?:$|\?)/i.test(url)
}

export function sanityOriginalSize(url: string) {
	const match = url.match(/-(\d+)x(\d+)\.(?:jpe?g|png|webp|gif|avif)(?:$|\?)/i)
	if (!match) return null
	return {width: Number(match[1]), height: Number(match[2])}
}

export function optimizedImageUrl(url: string, width?: number, quality = 75) {
	if (!url || !isOptimizableSanityUrl(url)) return url
	const original = sanityOriginalSize(url)
	const target = width ? Math.min(width, original?.width ?? width) : original?.width
	const parsed = new URL(url)
	if (target) parsed.searchParams.set('w', String(target))
	parsed.searchParams.set('fit', 'max')
	parsed.searchParams.set('auto', 'format')
	parsed.searchParams.set('q', String(quality))
	return parsed.toString()
}

export function imageSrcSet(url: string, quality = 75) {
	if (!isOptimizableSanityUrl(url)) return undefined
	const original = sanityOriginalSize(url)
	const max = original?.width ?? 2160
	const widths = WIDTHS.filter((width) => width < max)
	if (!widths.includes(max)) widths.push(max)
	return widths.map((width) => `${optimizedImageUrl(url, width, quality)} ${width}w`).join(', ')
}

export function optimizeImage(url: string, fallbackWidth = 1600): OptimizedImage {
	const original = sanityOriginalSize(url)
	const width = original ? Math.min(fallbackWidth, original.width) : fallbackWidth
	return {
		src: optimizedImageUrl(url, isOptimizableSanityUrl(url) ? width : undefined),
		srcset: imageSrcSet(url),
		width: original?.width ?? null,
		height: original?.height ?? null,
	}
}

function firstUrl(value: string | undefined) {
	return value?.trim() || ''
}

function lcpFromNode(node: LcpNode | null | undefined): {url: string; sizes: string} | null {
	if (!node?._type) return null

	if (node._type === 'hero') {
		const url = firstUrl(node.slides?.[0]?.imageUrl)
		return url ? {url, sizes: FULL_BLEED_SIZES} : null
	}

	if (node._type === 'section') {
		const background = firstUrl(node.backgroundImage?.url)
		if (background) return {url: background, sizes: FULL_BLEED_SIZES}
		for (const child of node.blocks ?? []) {
			const found = lcpFromNode(child)
			if (found) return found
		}
		return null
	}

	if (node._type === 'imageBlock') {
		const url = firstUrl(node.image?.url)
		return url ? {url, sizes: CONTENT_IMAGE_SIZES} : null
	}

	if (node._type === 'logoMarquee') {
		const url = firstUrl(node.backgroundImage?.url)
		return url ? {url, sizes: FULL_BLEED_SIZES} : null
	}

	if (node._type === 'featuredProduct') {
		const url = firstUrl(node.products?.[0]?.imageUrl)
		return url ? {url, sizes: CONTENT_IMAGE_SIZES} : null
	}

	if (node._type === 'leadershipGrid') {
		const url = firstUrl(node.leaders?.[0]?.imageUrl)
		return url ? {url, sizes: CONTENT_IMAGE_SIZES} : null
	}

	if (node._type === 'postGrid') {
		const url = firstUrl(node.featured?.imageUrl)
		return url ? {url, sizes: POST_FEATURED_SIZES} : null
	}

	if (node._type === 'columns') {
		for (const column of node.columns ?? []) {
			for (const child of column.blocks ?? []) {
				const found = lcpFromNode(child)
				if (found) return found
			}
		}
		return null
	}

	if (node._type === 'maximumWidth') {
		for (const child of node.blocks ?? []) {
			const found = lcpFromNode(child)
			if (found) return found
		}
	}

	return null
}

export function lcpImageFromBlocks(blocks: LcpNode[] | null | undefined): LcpImage | null {
	for (const block of blocks ?? []) {
		const found = lcpFromNode(block)
		if (!found) continue
		const image = optimizeImage(found.url, 1920)
		return {
			url: found.url,
			sizes: found.sizes,
			src: image.src,
			srcset: image.srcset,
		}
	}
	return null
}
