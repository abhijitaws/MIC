import {DEFAULT_LOCALE, localeSegment, OTHER_LOCALES, type Locale} from './i18n'
import {getLeaders} from './leadership'
import {getPages, getPostSettings, seoFrom} from './page'
import {getPosts} from './posts'
import {sampleBody, sampleFeatured, samplePosts} from './postSamples'

async function perLocale<T extends {params: Record<string, string>}>(
	locales: readonly Locale[],
	build: (locale: Locale) => Promise<T[]>,
) {
	const lists = await Promise.all(
		locales.map(async (locale) =>
			(await build(locale)).map((entry) =>
				locale === DEFAULT_LOCALE ? entry : {...entry, params: {...entry.params, lang: localeSegment(locale)}},
			),
		),
	)
	return lists.flat()
}

export const english = [DEFAULT_LOCALE] as const
export const translated = OTHER_LOCALES

export function localePaths() {
	return OTHER_LOCALES.map((locale) => ({params: {lang: localeSegment(locale)}}))
}

export function pagePaths(locales: readonly Locale[]) {
	return perLocale(locales, async (locale) =>
		(await getPages(locale)).map((page) => ({params: {slug: page.slug}})),
	)
}

export function leaderPaths(locales: readonly Locale[]) {
	return perLocale(locales, async (locale) => {
		const paths = (await getLeaders(locale)).map((leader) => ({params: {slug: leader.slug}}))
		if (!paths.some((path) => path.params.slug === 'steve-gabriel')) {
			paths.push({params: {slug: 'steve-gabriel'}})
		}
		return paths
	})
}

export function postPaths(locales: readonly Locale[]) {
	return perLocale(locales, async (locale) => {
		const [posts, settings] = await Promise.all([getPosts(locale), getPostSettings(locale)])
		const entries = posts.length
			? posts
			: [sampleFeatured, samplePosts[0]].map((sample) => ({
					post: {...sample, body: sampleBody},
					seo: seoFrom(null, `${sample.title} | MIC`, true),
				}))
		return entries.map(({post, seo}) => ({params: {slug: post.slug}, props: {post, seo, settings}}))
	})
}
