import {DEFAULT_LOCALE, localeFrom, translate} from './i18n'

const aligns = ['left', 'center', 'right'] as const
const transforms = ['none', 'uppercase', 'lowercase', 'capitalize'] as const
const families = ['loew', 'arial', 'georgia'] as const
const levels = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const
const kinds = ['bullet', 'number', 'check'] as const
const variants = ['colorFill', 'altColorFill', 'outline', 'altOutline'] as const
const columnLayouts = ['grid', 'flex'] as const
const contentLayouts = ['stack', 'flex'] as const
const verticalAligns = ['stretch', 'start', 'center', 'end'] as const
const horizontalAligns = ['start', 'center', 'end', 'between'] as const

export type TextAlign = (typeof aligns)[number]
export type TextTransform = (typeof transforms)[number]
export type FontFamily = (typeof families)[number]
export type HeadingLevel = (typeof levels)[number]
export type ListKind = (typeof kinds)[number]
export type ButtonVariant = (typeof variants)[number]

export type ViewportStyle = {
	fontSize: number | null
	lineHeight: number | null
	letterSpacing: number | null
	fontWeight: number | null
	textAlign: TextAlign | null
	textTransform: TextTransform | null
}

export type Space = {
	desktop: number | null
	tablet: number | null
	mobile: number | null
}

export type BlockStyle = {
	textColor: string | null
	backgroundColor: string | null
	fontFamily: FontFamily | null
	desktop: ViewportStyle
	tablet: ViewportStyle
	mobile: ViewportStyle
	marginTop: Space
	marginBottom: Space
	maxWidth: Space
	showOnDesktop: boolean
	showOnTablet: boolean
	showOnMobile: boolean
}

export type HeadingBlock = {
	_key: string
	_type: 'heading'
	text: string
	level: HeadingLevel
	style: BlockStyle
}

export type ParagraphBlock = {
	_key: string
	_type: 'paragraph'
	text: string
	style: BlockStyle
}

export type EyebrowBlock = {
	_key: string
	_type: 'eyebrow'
	text: string
	style: BlockStyle
}

export type ButtonBlock = {
	_key: string
	_type: 'button'
	label: string
	href: string
	openInNewTab: boolean
	variant: ButtonVariant
	minWidth: number | null
}

export type ListBlock = {
	_key: string
	_type: 'list'
	kind: ListKind
	items: {key: string; text: string}[]
	style: BlockStyle
}

const imageAligns = ['left', 'center', 'right'] as const
export type ImageAlign = (typeof imageAligns)[number]

export type ImageAsset = {
	url: string
	alt: string
	caption: string
	width: number | null
	height: number | null
}

export type Radius = {
	all: number | null
	topLeft: number | null
	topRight: number | null
	bottomRight: number | null
	bottomLeft: number | null
}

export type ImageBlock = {
	_key: string
	_type: 'imageBlock'
	image: ImageAsset
	mobileImage: ImageAsset | null
	showCaption: boolean
	isFullWidth: boolean
	align: ImageAlign
	href: string
	openInNewTab: boolean
	maxWidth: Space
	marginTop: Space
	marginBottom: Space
	borderRadius: {desktop: Radius; tablet: Radius; mobile: Radius}
	showOnDesktop: boolean
	showOnTablet: boolean
	showOnMobile: boolean
}

export type LogoItem = {
	key: string
	url: string
	alt: string
}

export type LogoMarqueeBlock = LayoutBox & {
	_key: string
	_type: 'logoMarquee'
	backgroundImage: {url: string; alt: string} | null
	speed: number
	logos: LogoItem[]
}

export type FeaturedProductItem = {
	key: string
	title: string
	text: string
	buttonLabel: string
	href: string
	imageUrl: string
	imageAlt: string
	logoUrl: string
	logoAlt: string
}

export type FeaturedProductBlock = LayoutBox & {
	_key: string
	_type: 'featuredProduct'
	eyebrow: string
	heading: string
	products: FeaturedProductItem[]
}

export type ProductListItem = {
	key: string
	title: string
}

export type ProductListBlock = LayoutBox & {
	_key: string
	_type: 'productList'
	eyebrow: string
	heading: string
	items: ProductListItem[]
}

export type LeadershipPerson = {
	key: string
	name: string
	role: string
	slug: string
	href: string
	imageUrl: string
	imageAlt: string
	bio: string
}

export type LeadershipGridBlock = LayoutBox & {
	_key: string
	_type: 'leadershipGrid'
	leaders: LeadershipPerson[]
	columnsDesktop: number
	columnsTablet: number
	columnsMobile: number
}

export type PostCategory = {
	key: string
	title: string
	slug: string
}

export type PostSummary = {
	key: string
	title: string
	slug: string
	href: string
	date: string
	dateLabel: string
	category: PostCategory | null
	imageUrl: string
	imageAlt: string
	imagePosition: string
	excerpt: string
}

export type PostGridBlock = LayoutBox & {
	_key: string
	_type: 'postGrid'
	eyebrow: string
	heading: string
	level: HeadingLevel
	showFeatured: boolean
	featured: PostSummary | null
	posts: PostSummary[]
	useSamples: boolean
	showFilters: boolean
	allLabel: string
	postsPerPage: number
	showPagination: boolean
	columnsDesktop: number
	columnsTablet: number
	columnsMobile: number
	headerBackgroundColor: string | null
}

export type MapButton = {
	label: string
	href: string
}

export type InteractiveMapPin = {
	key: string
	title: string
	places: string[]
	x: number
	y: number
}

export type InteractiveMapBlock = LayoutBox & {
	_key: string
	_type: 'interactiveMap'
	eyebrow: string
	heading: string
	text: string
	primaryButton: MapButton | null
	secondaryButton: MapButton | null
	pins: InteractiveMapPin[]
}

export type ContactFormField = {
	label: string
	placeholder: string
}

export type ContactFormBlock = LayoutBox & {
	_key: string
	_type: 'contactForm'
	firstName: ContactFormField
	lastName: ContactFormField
	email: ContactFormField
	phone: ContactFormField
	company: ContactFormField
	region: ContactFormField
	regions: string[]
	message: ContactFormField
	submitLabel: string
	privacyText: string
	privacyLabel: string
	privacyHref: string
	submitUrl: string
	successMessage: string
	errorMessage: string
}

export type LeafBlock = HeadingBlock | ParagraphBlock | EyebrowBlock | ButtonBlock | ListBlock | ImageBlock | LogoMarqueeBlock

export type ColumnAlign = (typeof verticalAligns)[number]
export type ColumnJustify = (typeof horizontalAligns)[number]

export type LayoutBox = {
	backgroundColor: string | null
	paddingTop: Space
	paddingRight: Space
	paddingBottom: Space
	paddingLeft: Space
	marginTop: Space
	marginBottom: Space
	minHeight: Space
	showOnDesktop: boolean
	showOnTablet: boolean
	showOnMobile: boolean
}

export type ColumnBlock = LayoutBox & {
	_key: string
	_type: 'column'
	span: number
	rows: number
	width: string
	contentLayout: (typeof contentLayouts)[number]
	verticalAlign: ColumnAlign
	horizontalAlign: ColumnJustify
	order: number
	borderColor: string | null
	borderWidth: number | null
	radius: number | null
	href: string
	openInNewTab: boolean
	blocks: NestedBlock[]
}

export type ColumnsBlock = LayoutBox & {
	_key: string
	_type: 'columns'
	layout: (typeof columnLayouts)[number]
	count: number
	columnGap: number
	rowGap: number
	verticalAlign: ColumnAlign
	horizontalAlign: ColumnJustify
	columns: ColumnBlock[]
}

const maximumWidthAligns = ['start', 'center', 'end'] as const
export type MaximumWidthAlign = (typeof maximumWidthAligns)[number]

export type MaximumWidthBlock = {
	_key: string
	_type: 'maximumWidth'
	maxWidth: number
	horizontalAlign: MaximumWidthAlign
	showOnDesktop: boolean
	showOnTablet: boolean
	showOnMobile: boolean
	blocks: NestedBlock[]
}

const buttonsLayouts = ['row', 'stack'] as const
const buttonsAligns = ['start', 'center', 'end'] as const
export type ButtonsLayout = (typeof buttonsLayouts)[number]
export type ButtonsAlign = (typeof buttonsAligns)[number]

export type ButtonsBlock = {
	_key: string
	_type: 'buttons'
	layout: ButtonsLayout
	horizontalAlign: ButtonsAlign
	tabletAlign: ButtonsAlign | null
	mobileAlign: ButtonsAlign | null
	marginTop: Space
	marginBottom: Space
	buttons: ButtonBlock[]
}

export type NestedBlock =
	| LeafBlock
	| ColumnsBlock
	| FeaturedProductBlock
	| ProductListBlock
	| LeadershipGridBlock
	| PostGridBlock
	| InteractiveMapBlock
	| ContactFormBlock
	| MaximumWidthBlock
	| ButtonsBlock

export type SectionWidth = 'boxed' | 'full'
export type SectionDisplay = 'block' | 'flex'
const sectionAligns = ['start', 'center', 'end', 'between', 'evenly'] as const
export type SectionAlign = (typeof sectionAligns)[number]

const legacyGradients: Record<string, string> = {
	blackTransparentBlack:
		'linear-gradient(180deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 0.5) 100%)',
	blackTransparentHorizontal:
		'linear-gradient(180deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 0.5) 100%), linear-gradient(90deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0) 50%)',
}

export type SectionBlock = LayoutBox & {
	_key: string
	_type: 'section'
	anchor: string
	width: SectionWidth
	height: number | null
	display: SectionDisplay
	verticalAlign: SectionAlign
	backgroundImage: {url: string; alt: string} | null
	backgroundGradient: string | null
	defaultGradient: boolean
	blocks: NestedBlock[]
}

export type ContentBlock = NestedBlock | SectionBlock

const fonts: Record<FontFamily, string> = {
	loew: "'Loew Variable', 'Loew', 'Arial Narrow', sans-serif",
	arial: 'Arial, sans-serif',
	georgia: 'Georgia, serif',
}

function record(value: unknown) {
	return value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
}

function num(value: unknown) {
	return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function choice<T extends string>(value: unknown, allowed: readonly T[]) {
	return typeof value === 'string' && allowed.includes(value as T) ? (value as T) : null
}

function color(value: unknown) {
	return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value) ? value : null
}

function gradient(value: unknown) {
	const raw = text(value)
	if (!raw) return null
	const css = legacyGradients[raw] || raw
	if (css.length > 500) return null
	if (/url\s*\(|expression|javascript|@import|[;{}<>\\'"]/i.test(css)) return null
	if (!/^[a-z0-9#(),.%\s/+-]+$/i.test(css)) return null
	return /^(?:(?:linear|radial)-gradient\([^()]*(?:\([^()]*\)[^()]*)*\)\s*,?\s*)+$/i.test(css) ? css : null
}

function flag(value: unknown) {
	return value !== false
}

function viewport(value: unknown): ViewportStyle {
	const source = record(value)
	return {
		fontSize: num(source.fontSize),
		lineHeight: num(source.lineHeight),
		letterSpacing: num(source.letterSpacing),
		fontWeight: num(source.fontWeight),
		textAlign: choice(source.textAlign, aligns),
		textTransform: choice(source.textTransform, transforms),
	}
}

function space(value: unknown): Space {
	const source = record(value)
	return {
		desktop: num(source.desktop),
		tablet: num(source.tablet),
		mobile: num(source.mobile),
	}
}

function clamp(value: unknown, min: number, max: number, fallback: number) {
	const next = num(value)
	if (next === null) return fallback
	return Math.min(max, Math.max(min, Math.round(next)))
}

function layoutFrom(source: Record<string, unknown>): LayoutBox {
	return {
		backgroundColor: color(source.backgroundColor),
		paddingTop: space(source.paddingTop),
		paddingRight: space(source.paddingRight),
		paddingBottom: space(source.paddingBottom),
		paddingLeft: space(source.paddingLeft),
		marginTop: space(source.marginTop),
		marginBottom: space(source.marginBottom),
		minHeight: space(source.minHeight),
		showOnDesktop: flag(source.showOnDesktop),
		showOnTablet: flag(source.showOnTablet),
		showOnMobile: flag(source.showOnMobile),
	}
}

function columnWidth(value: unknown) {
	const raw = text(value)
	if (/^\d+(\.\d+)?%$/.test(raw)) return Number(raw.slice(0, -1)) <= 100 ? raw : ''
	if (/^\d+(\.\d+)?px$/.test(raw)) return Number(raw.slice(0, -2)) <= 2000 ? raw : ''
	return ''
}

function link(value: unknown) {
	const href = text(value)
	if (href.startsWith('/') || /^https?:\/\//i.test(href)) return href
	if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+(?:\?[^\s]*)?$/i.test(href)) return href
	if (/^tel:\+?[0-9().\s-]{3,}$/i.test(href)) return href
	return ''
}

export function safeLink(value: unknown) {
	return link(value)
}

export function postDateLabel(date: string, locale: string = DEFAULT_LOCALE) {
	const match = date.match(/^(\d{4})-(\d{2})-(\d{2})/)
	if (!match) return ''
	return locale === DEFAULT_LOCALE ? `${match[2]}/${match[3]}/${match[1]}` : `${match[3]}/${match[2]}/${match[1]}`
}

export function postExcerpt(value: string, limit = 220) {
	const clean = value.replace(/\s+/g, ' ').trim()
	if (clean.length <= limit) return clean
	const cut = clean.slice(0, limit)
	const end = cut.lastIndexOf(' ')
	return `${(end > 0 ? cut.slice(0, end) : cut).replace(/[\s,;:.–—-]+$/, '')}...`
}

export function postFrom(value: unknown): PostSummary | null {
	const source = record(value)
	const key = text(source._id)
	const title = text(source.title)
	const slug = text(source.slug)
	if (!key || !title || !slug) return null
	const image = record(source.image)
	const hotspot = record(image.hotspot)
	const x = num(hotspot.x)
	const y = num(hotspot.y)
	const category = record(source.category)
	const categoryKey = text(category._id)
	const categoryTitle = text(category.title)
	const categorySlug = text(category.slug)
	const date = text(source.date).slice(0, 10)
	return {
		key,
		title,
		slug,
		href: `/news/${slug}`,
		date,
		dateLabel: postDateLabel(date, localeFrom(source.locale)),
		category:
			categoryKey && categoryTitle && categorySlug
				? {key: categoryKey, title: categoryTitle, slug: categorySlug}
				: null,
		imageUrl: text(image.url),
		imageAlt: text(image.alt) || title,
		imagePosition:
			x === null || y === null ? '' : `${Math.round(x * 100)}% ${Math.round(y * 100)}%`,
		excerpt: postExcerpt(text(source.excerpt) || text(source.summary)),
	}
}

function postGridFrom(key: string, source: Record<string, unknown>): PostGridBlock {
	const seen = new Set<string>()
	let posts = (Array.isArray(source.posts) ? source.posts : []).flatMap((item) => {
		const post = postFrom(item)
		if (!post || seen.has(post.key)) return []
		seen.add(post.key)
		return [post]
	})
	if (source.source !== 'manual') {
		const allowed = Array.isArray(source.categories) ? source.categories.map(text).filter(Boolean) : []
		if (allowed.length) posts = posts.filter((post) => post.category && allowed.includes(post.category.key))
		if (source.orderBy === 'oldest') posts = [...posts].reverse()
		if (source.orderBy === 'titleAsc') posts = [...posts].sort((a, b) => a.title.localeCompare(b.title))
	}
	const showFeatured = flag(source.showFeatured)
	const featured = showFeatured ? (postFrom(source.featuredPost) ?? posts[0] ?? null) : null
	return {
		_key: key,
		_type: 'postGrid',
		eyebrow: text(source.eyebrow),
		heading: text(source.heading),
		level: choice(source.level, levels) || 'h1',
		showFeatured,
		featured,
		posts: posts.filter((post) => post.key !== featured?.key),
		useSamples: num(source.totalPosts) === 0,
		showFilters: flag(source.showFilters),
		allLabel: translate(localeFrom(source.locale), text(source.allLabel) || 'All'),
		postsPerPage: clamp(source.postsPerPage, 1, 60, 9),
		showPagination: flag(source.showPagination),
		columnsDesktop: clamp(source.columnsDesktop, 1, 6, 3),
		columnsTablet: clamp(source.columnsTablet, 1, 6, 2),
		columnsMobile: clamp(source.columnsMobile, 1, 6, 1),
		headerBackgroundColor: color(source.headerBackgroundColor),
		...layoutFrom(source),
	}
}

function percent(value: unknown) {
	const next = num(value)
	if (next === null) return null
	return Math.min(100, Math.max(0, next))
}

function mapButton(value: unknown): MapButton | null {
	const source = record(value)
	const label = text(source.label)
	const href = link(source.href)
	return label && href ? {label, href} : null
}

const defaultRegions = [
	'North America',
	'Central America',
	'Caribbean',
	'South America',
	'Europe',
	'Africa',
	'Other',
]

function formField(value: unknown, label: string, placeholder: string, t: (value: string) => string): ContactFormField {
	const source = record(value)
	return {
		label: t(text(source.label) || label),
		placeholder: t(text(source.placeholder) || placeholder),
	}
}

export function blockStyle(value: unknown): BlockStyle {
	const source = record(value)
	return {
		textColor: color(source.textColor),
		backgroundColor: color(source.backgroundColor),
		fontFamily: choice(source.fontFamily, families),
		desktop: viewport(source.desktop),
		tablet: viewport(source.tablet),
		mobile: viewport(source.mobile),
		marginTop: space(source.marginTop),
		marginBottom: space(source.marginBottom),
		maxWidth: space(source.maxWidth),
		showOnDesktop: flag(source.showOnDesktop),
		showOnTablet: flag(source.showOnTablet),
		showOnMobile: flag(source.showOnMobile),
	}
}

function px(value: number | null) {
	return value === null ? null : `${value}px`
}

export function styleAttribute(style: BlockStyle) {
	const parts: string[] = []
	const add = (name: string, value: string | null) => {
		if (value) parts.push(`${name}:${value}`)
	}
	const type = (suffix: string, view: ViewportStyle) => {
		add(`--fs${suffix}`, px(view.fontSize))
		add(`--lh${suffix}`, view.lineHeight === null ? null : String(view.lineHeight))
		add(`--ls${suffix}`, px(view.letterSpacing))
		add(`--fw${suffix}`, view.fontWeight === null ? null : String(view.fontWeight))
		add(`--align${suffix}`, view.textAlign)
		add(`--transform${suffix}`, view.textTransform)
	}
	const edges = (name: string, box: Space) => {
		add(name, px(box.desktop))
		add(`${name}-t`, px(box.tablet))
		add(`${name}-m`, px(box.mobile))
	}

	add('--color', style.textColor)
	add('--bg', style.backgroundColor)
	add('--font', style.fontFamily ? fonts[style.fontFamily] : null)
	type('', style.desktop)
	type('-t', style.tablet)
	type('-m', style.mobile)
	edges('--mt', style.marginTop)
	edges('--mb', style.marginBottom)
	edges('--max', style.maxWidth)
	return parts.join(';')
}

const verticalCss: Record<ColumnAlign, string> = {
	stretch: 'stretch',
	start: 'flex-start',
	center: 'center',
	end: 'flex-end',
}

const horizontalCss: Record<ColumnJustify, string> = {
	start: 'flex-start',
	center: 'center',
	end: 'flex-end',
	between: 'space-between',
}

export function leadershipGridStyleAttribute(block: LeadershipGridBlock) {
	return layoutStyleAttribute(block, [
		['--cols', String(block.columnsDesktop)],
		['--cols-t', String(block.columnsTablet)],
		['--cols-m', String(block.columnsMobile)],
	])
}

export function postGridStyleAttribute(block: PostGridBlock) {
	return layoutStyleAttribute(block, [
		['--cols', String(block.columnsDesktop)],
		['--cols-t', String(block.columnsTablet)],
		['--cols-m', String(block.columnsMobile)],
		['--post-grid-top-bg', block.headerBackgroundColor],
	])
}

export function layoutStyleAttribute(block: LayoutBox, extra: [string, string | null][] = []) {
	const parts: [string, string | null][] = [['--box-bg', block.backgroundColor], ...extra]
	const edges = (name: string, box: Space) => {
		parts.push([name, px(box.desktop)], [`${name}-t`, px(box.tablet)], [`${name}-m`, px(box.mobile)])
	}
	edges('--box-pt', block.paddingTop)
	edges('--box-pr', block.paddingRight)
	edges('--box-pb', block.paddingBottom)
	edges('--box-pl', block.paddingLeft)
	edges('--box-mt', block.marginTop)
	edges('--box-mb', block.marginBottom)
	edges('--box-min', block.minHeight)
	return parts.flatMap(([name, value]) => (value ? [`${name}:${value}`] : [])).join(';')
}

export function sectionStyleAttribute(block: SectionBlock) {
	return layoutStyleAttribute(block, [
		['--box-height', block.height === null ? null : `${block.height}vh`],
	])
}

export function maximumWidthStyleAttribute(block: MaximumWidthBlock) {
	return `--max-width:${block.maxWidth}px`
}

export function buttonsStyleAttribute(block: ButtonsBlock) {
	const parts: string[] = []
	const add = (name: string, value: string | null) => {
		if (value) parts.push(`${name}:${value}`)
	}
	const edges = (name: string, box: Space) => {
		add(name, px(box.desktop))
		add(`${name}-t`, px(box.tablet))
		add(`${name}-m`, px(box.mobile))
	}
	const justify = (value: ButtonsAlign | null) =>
		value === 'center' ? 'center' : value === 'end' ? 'flex-end' : value === 'start' ? 'flex-start' : null
	const align = (value: ButtonsAlign | null) =>
		value === 'center' ? 'center' : value === 'end' ? 'flex-end' : value === 'start' ? 'flex-start' : null

	add('--btn-justify', justify(block.horizontalAlign))
	add('--btn-justify-t', justify(block.tabletAlign))
	add('--btn-justify-m', justify(block.mobileAlign))
	add('--btn-align', align(block.horizontalAlign))
	add('--btn-align-t', align(block.tabletAlign))
	add('--btn-align-m', align(block.mobileAlign))
	edges('--mt', block.marginTop)
	edges('--mb', block.marginBottom)
	return parts.join(';')
}

export function buttonStyleAttribute(block: ButtonBlock) {
	return block.minWidth === null ? '' : `--btn-min:${block.minWidth}px`
}

function radiusCss(radius: Radius) {
	const corners = [radius.topLeft, radius.topRight, radius.bottomRight, radius.bottomLeft]
	const hasCorner = corners.some((value) => value !== null)
	if (!hasCorner) return px(radius.all)
	const fallback = radius.all ?? 0
	return corners.map((value) => `${value ?? fallback}px`).join(' ')
}

export function imageStyleAttribute(block: ImageBlock) {
	const parts: string[] = []
	const add = (name: string, value: string | null) => {
		if (value) parts.push(`${name}:${value}`)
	}
	const edges = (name: string, box: Space) => {
		add(name, px(box.desktop))
		add(`${name}-t`, px(box.tablet))
		add(`${name}-m`, px(box.mobile))
	}
	edges('--mt', block.marginTop)
	edges('--mb', block.marginBottom)
	edges('--max', block.maxWidth)
	add('--radius', radiusCss(block.borderRadius.desktop))
	add('--radius-t', radiusCss(block.borderRadius.tablet))
	add('--radius-m', radiusCss(block.borderRadius.mobile))
	return parts.join(';')
}

function buttonVariant(value: unknown): ButtonVariant {
	if (value === 'fill') return 'colorFill'
	return choice(value, variants) || 'colorFill'
}

function imageAsset(value: unknown): ImageAsset | null {
	const source = record(value)
	const url = text(source.url)
	if (!url) return null
	const width = num(source.width)
	const height = num(source.height)
	return {
		url,
		alt: text(source.alt),
		caption: text(source.caption),
		width: width === null ? null : Math.round(width),
		height: height === null ? null : Math.round(height),
	}
}

function radiusValue(value: unknown) {
	const next = num(value)
	if (next === null) return null
	return Math.min(400, Math.max(0, Math.round(next)))
}

function radiusFrom(value: unknown): Radius {
	const source = record(value)
	return {
		all: radiusValue(source.all),
		topLeft: radiusValue(source.topLeft),
		topRight: radiusValue(source.topRight),
		bottomRight: radiusValue(source.bottomRight),
		bottomLeft: radiusValue(source.bottomLeft),
	}
}

function imageFrom(key: string, source: Record<string, unknown>): ImageBlock | null {
	const image = imageAsset(source.image)
	if (!image) return null
	const href = link(source.href)
	const radius = record(source.borderRadius)
	return {
		_key: key,
		_type: 'imageBlock',
		image,
		mobileImage: imageAsset(source.mobileImage),
		showCaption: flag(source.showCaption),
		isFullWidth: source.isFullWidth !== false,
		align: choice(source.align, imageAligns) || 'left',
		href,
		openInNewTab: href ? source.openInNewTab === true : false,
		maxWidth: space(source.maxWidth),
		marginTop: space(source.marginTop),
		marginBottom: space(source.marginBottom),
		borderRadius: {
			desktop: radiusFrom(radius.desktop),
			tablet: radiusFrom(radius.tablet),
			mobile: radiusFrom(radius.mobile),
		},
		showOnDesktop: flag(source.showOnDesktop),
		showOnTablet: flag(source.showOnTablet),
		showOnMobile: flag(source.showOnMobile),
	}
}

function buttonFrom(value: unknown): ButtonBlock | null {
	const source = record(value)
	if (typeof source._key !== 'string') return null
	const label = text(source.label)
	const href = link(source.href)
	if (!label || !href) return null
	const minWidth = num(source.minWidth)
	return {
		_key: source._key,
		_type: 'button',
		label,
		href,
		openInNewTab: source.openInNewTab === true,
		variant: buttonVariant(source.variant),
		minWidth: minWidth === null ? null : clamp(minWidth, 0, 800, 160),
	}
}

export function columnsStyleAttribute(block: ColumnsBlock) {
	return layoutStyleAttribute(block, [
		['--box-col-gap', px(block.columnGap)],
		['--box-row-gap', px(block.rowGap)],
		['--box-align', verticalCss[block.verticalAlign]],
		['--box-justify', horizontalCss[block.horizontalAlign]],
	])
}

export function columnStyleAttribute(block: ColumnBlock) {
	return layoutStyleAttribute(block, [
		['--box-span', String(block.span)],
		['--box-rows', String(block.rows)],
		['--box-width', block.width || null],
		['--box-order', String(block.order)],
		['--box-radius', px(block.radius)],
		['--box-border', block.borderColor],
		['--box-border-width', block.borderColor ? px(block.borderWidth ?? 1) : null],
		['--box-align', verticalCss[block.verticalAlign]],
		['--box-justify', horizontalCss[block.horizontalAlign]],
	])
}

export function visibilityClass(
	style: Pick<BlockStyle, 'showOnDesktop' | 'showOnTablet' | 'showOnMobile'>,
) {
	return [
		!style.showOnDesktop && 'is-hidden-desktop',
		!style.showOnTablet && 'is-hidden-tablet',
		!style.showOnMobile && 'is-hidden-mobile',
	].filter(Boolean)
}

function text(value: unknown) {
	return typeof value === 'string' ? value.trim() : ''
}

function nestedFrom(value: unknown): NestedBlock[] {
	return Array.isArray(value)
		? value.flatMap((item): NestedBlock[] => {
				const next = contentFrom(item as {_key?: unknown; _type?: unknown})
				return next && next._type !== 'section' ? [next] : []
			})
		: []
}

function columnFrom(value: unknown): ColumnBlock | null {
	const source = record(value)
	if (typeof source._key !== 'string') return null
	const href = link(source.href)
	return {
		_key: source._key,
		_type: 'column',
		span: clamp(source.spanColumns, 1, 6, 1),
		rows: clamp(source.spanRows, 1, 6, 1),
		width: columnWidth(source.width),
		contentLayout: choice(source.contentLayout, contentLayouts) || 'stack',
		verticalAlign: choice(source.verticalAlign, verticalAligns) || 'start',
		horizontalAlign: choice(source.horizontalAlign, horizontalAligns) || 'start',
		order: clamp(source.stackOrder, -10, 10, 0),
		borderColor: color(source.borderColor),
		borderWidth: num(source.borderWidth) === null ? null : clamp(source.borderWidth, 0, 10, 0),
		radius: num(source.radius) === null ? null : clamp(source.radius, 0, 100, 0),
		href,
		openInNewTab: href ? source.openInNewTab === true : false,
		...layoutFrom(source),
		blocks: nestedFrom(source.content),
	}
}

export function contentFrom(block: {_key?: unknown; _type?: unknown} | null): ContentBlock | null {
	if (!block || typeof block._key !== 'string') return null
	const source = record(block)
	const style = blockStyle(source)
	// The Studio pre-fills some fields in English, so built-in defaults are translated here.
	const t = (value: string) => translate(localeFrom(source.locale), value)

	if (block._type === 'heading') {
		const value = text(source.text)
		if (!value) return null
		return {
			_key: block._key,
			_type: 'heading',
			text: value,
			level: choice(source.level, levels) || 'h2',
			style,
		}
	}

	if (block._type === 'paragraph') {
		const value = text(source.text)
		if (!value) return null
		return {_key: block._key, _type: 'paragraph', text: value, style}
	}

	if (block._type === 'eyebrow') {
		const value = text(source.text)
		if (!value) return null
		return {_key: block._key, _type: 'eyebrow', text: value, style}
	}

	if (block._type === 'button') {
		return buttonFrom(block)
	}

	if (block._type === 'imageBlock') {
		return imageFrom(block._key, source)
	}

	if (block._type === 'featuredProduct') {
		const products = Array.isArray(source.products)
			? source.products.flatMap((item) => {
					const entry = record(item)
					const title = text(entry.title)
					if (typeof entry._key !== 'string' || !title) return []
					const image = record(entry.image)
					const logo = record(entry.logo)
					return [
						{
							key: entry._key,
							title,
							text: text(entry.text),
							buttonLabel: t(text(entry.buttonLabel) || 'Learn More'),
							href: link(entry.href),
							imageUrl: text(image.url),
							imageAlt: text(image.alt),
							logoUrl: text(logo.url),
							logoAlt: text(logo.alt),
						},
					]
				})
			: []
		const heading = text(source.heading)
		if (!heading) return null
		return {
			_key: block._key,
			_type: 'featuredProduct',
			eyebrow: text(source.eyebrow),
			heading,
			products,
			...layoutFrom(source),
		}
	}

	if (block._type === 'interactiveMap') {
		const heading = text(source.heading)
		if (!heading) return null
		const pins = Array.isArray(source.pins)
			? source.pins.flatMap((item) => {
					const entry = record(item)
					const title = text(entry.title)
					const x = percent(entry.x)
					const y = percent(entry.y)
					if (typeof entry._key !== 'string' || !title || x === null || y === null) return []
					const places = Array.isArray(entry.places)
						? entry.places.flatMap((place) => {
								const value = text(place)
								return value ? [value] : []
							})
						: []
					return [{key: entry._key, title, places, x, y}]
				})
			: []
		return {
			_key: block._key,
			_type: 'interactiveMap',
			eyebrow: text(source.eyebrow),
			heading,
			text: text(source.text),
			primaryButton: mapButton(source.primaryButton),
			secondaryButton: mapButton(source.secondaryButton),
			pins,
			...layoutFrom(source),
		}
	}

	if (block._type === 'contactForm') {
		const regions = Array.isArray(source.regions)
			? source.regions.flatMap((item) => {
					const value = text(item)
					return value ? [value] : []
				})
			: []
		return {
			_key: block._key,
			_type: 'contactForm',
			firstName: formField(source.firstName, 'First Name', 'Enter First Name', t),
			lastName: formField(source.lastName, 'Last Name', 'Enter Last Name', t),
			email: formField(source.email, 'Email', 'Enter Email Address', t),
			phone: formField(source.phone, 'Phone', 'Enter Phone Number', t),
			company: formField(source.company, 'Company', 'Enter Company Name', t),
			region: formField(source.region, 'Region', 'Select your region', t),
			regions: (regions.length ? regions : defaultRegions).map(t),
			message: formField(source.message, 'Message', 'Enter Message', t),
			submitLabel: t(text(source.submitLabel) || 'Submit'),
			privacyText: t(text(source.privacyText) ||
				'*By submitting, the data provided will be used to perform your request according to the'),
			privacyLabel: t(text(source.privacyLabel) || 'Privacy Policy'),
			privacyHref: link(source.privacyHref) || '/privacy-policy',
			submitUrl: link(source.submitUrl),
			successMessage: t(text(source.successMessage) ||
				'Thank you. We received your message and will be in touch shortly.'),
			errorMessage: t(text(source.errorMessage) || 'Something went wrong. Please try again.'),
			...layoutFrom(source),
		}
	}

	if (block._type === 'leadershipGrid') {
		const leaders = Array.isArray(source.leaders)
			? source.leaders.flatMap((item) => {
					const entry = record(item)
					const name = text(entry.name)
					const slug = text(entry.slug)
					const key = text(entry._id) || text(entry._key)
					if (!key || !name || !slug) return []
					const photo = record(entry.photo)
					return [
						{
							key,
							name,
							role: text(entry.role),
							slug,
							href: `/leadership/${slug}`,
							imageUrl: text(photo.url),
							imageAlt: text(photo.alt) || name,
							bio: typeof entry.bio === 'string' ? entry.bio.trim() : '',
						},
					]
				})
			: []
		return {
			_key: block._key,
			_type: 'leadershipGrid',
			leaders,
			columnsDesktop: clamp(source.columnsDesktop, 1, 6, 4),
			columnsTablet: clamp(source.columnsTablet, 1, 6, 2),
			columnsMobile: clamp(source.columnsMobile, 1, 6, 1),
			...layoutFrom(source),
		}
	}

	if (block._type === 'postGrid') {
		return postGridFrom(block._key, source)
	}

	if (block._type === 'productList') {
		const items = Array.isArray(source.items)
			? source.items.flatMap((item) => {
					const entry = record(item)
					const title = text(entry.title)
					return typeof entry._key === 'string' && title ? [{key: entry._key, title}] : []
				})
			: []
		const heading = text(source.heading)
		if (!heading) return null
		return {
			_key: block._key,
			_type: 'productList',
			eyebrow: text(source.eyebrow),
			heading,
			items,
			...layoutFrom(source),
		}
	}

	if (block._type === 'logoMarquee') {
		const logos = Array.isArray(source.logos)
			? source.logos.flatMap((item) => {
					const entry = record(item)
					const url = text(entry.url)
					return typeof entry._key === 'string' && url
						? [{key: entry._key, url, alt: text(entry.alt)}]
						: []
				})
			: []
		const image = record(source.backgroundImage)
		const imageUrl = text(image.url)
		return {
			_key: block._key,
			_type: 'logoMarquee',
			backgroundImage: imageUrl ? {url: imageUrl, alt: text(image.alt)} : null,
			speed: clamp(source.speed, 10, 120, 30),
			logos,
			...layoutFrom(source),
		}
	}

	if (block._type === 'buttons') {
		const items = Array.isArray(source.items)
			? source.items.flatMap((item) => {
					const next = buttonFrom(item)
					return next ? [next] : []
				})
			: []
		if (items.length === 0) return null
		return {
			_key: block._key,
			_type: 'buttons',
			layout: choice(source.layout, buttonsLayouts) || 'row',
			horizontalAlign: choice(source.horizontalAlign, buttonsAligns) || 'start',
			tabletAlign: choice(source.tabletAlign, buttonsAligns),
			mobileAlign: choice(source.mobileAlign, buttonsAligns),
			marginTop: space(source.marginTop),
			marginBottom: space(source.marginBottom),
			buttons: items,
		}
	}

	if (block._type === 'maximumWidth') {
		const blocks = nestedFrom(source.content).filter(
			(item) =>
				item._type === 'heading' ||
				item._type === 'eyebrow' ||
				item._type === 'paragraph' ||
				item._type === 'button' ||
				item._type === 'buttons' ||
				item._type === 'list' ||
				item._type === 'imageBlock',
		)
		if (blocks.length === 0) return null
		return {
			_key: block._key,
			_type: 'maximumWidth',
			maxWidth: clamp(source.maxWidth, 100, 1920, 992),
			horizontalAlign: choice(source.horizontalAlign, maximumWidthAligns) || 'start',
			showOnDesktop: flag(source.showOnDesktop),
			showOnTablet: flag(source.showOnTablet),
			showOnMobile: flag(source.showOnMobile),
			blocks,
		}
	}

	if (block._type === 'columns') {
		const columns = Array.isArray(source.columns)
			? source.columns.flatMap((item) => {
					const next = columnFrom(item)
					return next ? [next] : []
				})
			: []
		return {
			_key: block._key,
			_type: 'columns',
			layout: source.layout === 'flex' ? 'flex' : 'grid',
			count: clamp(source.count, 1, 6, 2),
			columnGap: clamp(source.columnGap, 0, 200, 20),
			rowGap: clamp(source.rowGap, 0, 200, 20),
			verticalAlign: choice(source.verticalAlign, verticalAligns) || 'stretch',
			horizontalAlign: choice(source.horizontalAlign, horizontalAligns) || 'start',
			...layoutFrom(source),
			columns,
		}
	}

	if (block._type === 'section') {
		const image = record(source.backgroundImage)
		const imageUrl = text(image.url)
		const anchor = text(source.anchor)
		const height = num(source.height)
		return {
			_key: block._key,
			_type: 'section',
			anchor: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(anchor) ? anchor : '',
			width: source.width === 'full' ? 'full' : 'boxed',
			height: height === null ? null : clamp(height, 0, 100, 0),
			display: source.display === 'flex' ? 'flex' : 'block',
			verticalAlign: choice(source.verticalAlign, sectionAligns) || 'start',
			backgroundImage: imageUrl ? {url: imageUrl, alt: text(image.alt)} : null,
			backgroundGradient: gradient(source.backgroundGradient),
			defaultGradient: source.defaultGradient === true,
			...layoutFrom(source),
			blocks: nestedFrom(source.content),
		}
	}

	if (block._type === 'list') {
		const items = Array.isArray(source.items)
			? source.items.flatMap((item) => {
					const entry = record(item)
					const value = text(entry.text)
					return typeof entry._key === 'string' && value ? [{key: entry._key, text: value}] : []
				})
			: []
		if (items.length === 0) return null
		return {
			_key: block._key,
			_type: 'list',
			kind: choice(source.kind, kinds) || 'bullet',
			items,
			style,
		}
	}

	return null
}
