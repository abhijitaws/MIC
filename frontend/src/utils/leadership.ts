import {defineQuery} from 'groq'
import {sanityClient} from 'sanity:client'
import type {LeadershipGridBlock, LeadershipPerson} from './content'
import {DEFAULT_LOCALE, type Locale} from './i18n'
import {localizedSeo, seoFrom, type PageSeo} from './page'
import {getTranslationIndex, isFallback, languagesToFetch, selectForLocale} from './translations'

const leadershipFields = `
  _id,
  language,
  name,
  role,
  "slug": slug.current,
  bio,
  photo{ alt, "url": asset->url }
`

const leaderSeo = `
  seo{
    title,
    description,
    noIndex,
    image{ alt, "url": asset->url }
  }
`

const LEADERS_WITH_SEO_QUERY = defineQuery(`
  *[_type in ["leader", "leadership"] && defined(slug.current) && coalesce(language, "en") in $languages] | order(coalesce(order, 9999) asc, name asc) {
    ${leadershipFields},
    ${leaderSeo}
  }
`)

type RawLeader = {
	language?: unknown
	_id?: unknown
	name?: unknown
	role?: unknown
	slug?: unknown
	bio?: unknown
	photo?: {alt?: unknown; url?: unknown} | null
	seo?: {
		title?: unknown
		description?: unknown
		noIndex?: unknown
		image?: {alt?: unknown; url?: unknown} | null
	} | null
}

function text(value: unknown) {
	return typeof value === 'string' ? value.trim() : ''
}

export function leaderFrom(value: RawLeader | null | undefined): LeadershipPerson | null {
	const name = text(value?.name)
	const slug = text(value?.slug)
	const key = text(value?._id)
	if (!name || !slug || !key) return null
	return {
		key,
		name,
		role: text(value?.role),
		slug,
		href: `/leadership/${slug}`,
		imageUrl: text(value?.photo?.url),
		imageAlt: text(value?.photo?.alt) || name,
		bio: typeof value?.bio === 'string' ? value.bio.trim() : '',
	}
}

export async function getLeaders(locale: Locale = DEFAULT_LOCALE): Promise<LeadershipPerson[]> {
	return (await getLeadersWithSeo(locale)).map(({leader}) => leader)
}

export async function getLeadersWithSeo(
	locale: Locale = DEFAULT_LOCALE,
): Promise<{leader: LeadershipPerson; seo: PageSeo}[]> {
	const [leaders, index] = await Promise.all([
		sanityClient.fetch(LEADERS_WITH_SEO_QUERY, {languages: languagesToFetch(locale)}) as Promise<RawLeader[] | null>,
		getTranslationIndex(),
	])
	return selectForLocale(leaders, index, locale).flatMap((item) => {
		const leader = leaderFrom(item)
		if (!leader) return []
		const seo = seoFrom(item, `${leader.name} | MIC`)
		return [{leader, seo: localizedSeo(seo, isFallback(item.language, locale))}]
	})
}

export async function getLeaderBySlug(
	slug: string,
	locale: Locale = DEFAULT_LOCALE,
): Promise<{leader: LeadershipPerson; seo: PageSeo} | null> {
	const leaders = await getLeadersWithSeo(locale)
	return leaders.find(({leader}) => leader.slug === slug) ?? null
}

export function leadershipGridBlock(leaders: LeadershipPerson[]): LeadershipGridBlock {
	return {
		_key: 'leadership-grid',
		_type: 'leadershipGrid',
		leaders,
		columnsDesktop: 4,
		columnsTablet: 2,
		columnsMobile: 1,
		backgroundColor: '#F0F3F7',
		paddingTop: {desktop: 40, tablet: 32, mobile: 24},
		paddingRight: {desktop: null, tablet: null, mobile: null},
		paddingBottom: {desktop: 80, tablet: 64, mobile: 48},
		paddingLeft: {desktop: null, tablet: null, mobile: null},
		marginTop: {desktop: null, tablet: null, mobile: null},
		marginBottom: {desktop: null, tablet: null, mobile: null},
		minHeight: {desktop: null, tablet: null, mobile: null},
		showOnDesktop: true,
		showOnTablet: true,
		showOnMobile: true,
	}
}

export function bioParagraphs(bio: string) {
	return bio
		.split(/\n\s*\n/)
		.map((paragraph) => paragraph.replace(/\s+/g, ' ').trim())
		.filter(Boolean)
}
