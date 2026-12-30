import {defineQuery} from 'groq'
import {sanityClient} from 'sanity:client'
import type {LeadershipGridBlock, LeadershipPerson} from './content'
import {seoFrom, type PageSeo} from './page'

const leadershipFields = `
  _id,
  name,
  role,
  "slug": slug.current,
  bio,
  photo{ alt, "url": asset->url }
`

const LEADERS_QUERY = defineQuery(`
  *[_type in ["leader", "leadership"] && defined(slug.current)] | order(coalesce(order, 9999) asc, name asc) {
    ${leadershipFields}
  }
`)

const leaderSeo = `
  seo{
    title,
    description,
    noIndex,
    image{ alt, "url": asset->url }
  }
`

const LEADERS_WITH_SEO_QUERY = defineQuery(`
  *[_type in ["leader", "leadership"] && defined(slug.current)] | order(coalesce(order, 9999) asc, name asc) {
    ${leadershipFields},
    ${leaderSeo}
  }
`)

const LEADER_QUERY = defineQuery(`
  *[_type in ["leader", "leadership"] && slug.current == $slug][0]{
    ${leadershipFields},
    ${leaderSeo}
  }
`)

type RawLeader = {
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

export async function getLeaders(): Promise<LeadershipPerson[]> {
	const leaders = (await sanityClient.fetch(LEADERS_QUERY)) as RawLeader[] | null
	return (leaders ?? []).flatMap((item) => {
		const next = leaderFrom(item)
		return next ? [next] : []
	})
}

export async function getLeadersWithSeo(): Promise<{leader: LeadershipPerson; seo: PageSeo}[]> {
	const leaders = (await sanityClient.fetch(LEADERS_WITH_SEO_QUERY)) as RawLeader[] | null
	return (leaders ?? []).flatMap((item) => {
		const leader = leaderFrom(item)
		return leader ? [{leader, seo: seoFrom(item, `${leader.name} | MIC`)}] : []
	})
}

export async function getLeaderBySlug(
	slug: string,
): Promise<{leader: LeadershipPerson; seo: PageSeo} | null> {
	const raw = (await sanityClient.fetch(LEADER_QUERY, {slug})) as RawLeader | null
	const leader = leaderFrom(raw)
	if (!leader) return null
	return {leader, seo: seoFrom(raw, `${leader.name} | MIC`)}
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
