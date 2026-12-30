import {defineQuery} from 'groq'
import {sanityClient} from 'sanity:client'
import {postFrom, type PostSummary} from './content'
import {DEFAULT_LOCALE, type Locale} from './i18n'
import {getLocaleContent, localizedSeo, postFields, seoFrom, type PageSeo} from './page'
import {getTranslationIndex, isFallback, languagesToFetch, localizePost, selectForLocale} from './translations'
import {richTextParagraphs, type RawRichBlock} from './richText'

const POSTS_QUERY = defineQuery(`
  *[_type == "post" && defined(slug.current) && coalesce(language, "en") in $languages] | order(coalesce(publishedAt, _createdAt) desc, _createdAt desc) {
    language,
    ${postFields},
    body[]{
      _type,
      style,
      listItem,
      level,
      children[]{ text, marks },
      markDefs[]{ _key, _type, href, openInNewTab },
      alt,
      caption,
      "url": asset->url
    },
    seo{
      title,
      description,
      noIndex,
      image{ alt, "url": asset->url }
    }
  }
`)

export type Post = PostSummary & {body: RawRichBlock[]; paragraphs: string[]}

type RawPost = {_id?: unknown; language?: unknown; body?: RawRichBlock[] | null; seo?: Record<string, unknown> | null}

export async function getPosts(locale: Locale = DEFAULT_LOCALE): Promise<{post: Post; seo: PageSeo}[]> {
	const [raw, index, content] = await Promise.all([
		sanityClient.fetch(POSTS_QUERY, {languages: languagesToFetch(locale)}) as Promise<RawPost[] | null>,
		getTranslationIndex(),
		locale === DEFAULT_LOCALE ? null : getLocaleContent(locale),
	])
	return selectForLocale(raw, index, locale).flatMap((item) => {
		const summary = postFrom(content ? localizePost(item, content) : item)
		if (!summary) return []
		const body = item.body ?? []
		const seo = seoFrom(
			{
				seo: {
					...item.seo,
					description: item.seo?.description || summary.excerpt,
					image: (item.seo?.image as {url?: unknown} | null)?.url
						? (item.seo?.image as {url?: unknown})
						: {url: summary.imageUrl, alt: summary.imageAlt},
				},
			},
			`${summary.title} | MIC`,
		)
		return [
			{
				post: {...summary, body, paragraphs: richTextParagraphs(body)},
				seo: localizedSeo(seo, isFallback(item.language, locale)),
			},
		]
	})
}
