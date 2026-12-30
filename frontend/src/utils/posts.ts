import {defineQuery} from 'groq'
import {sanityClient} from 'sanity:client'
import {postFrom, type PostSummary} from './content'
import {postFields, seoFrom, type PageSeo} from './page'
import {richTextParagraphs, type RawRichBlock} from './richText'

const POSTS_QUERY = defineQuery(`
  *[_type == "post" && defined(slug.current)] | order(coalesce(publishedAt, _createdAt) desc, _createdAt desc) {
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

type RawPost = {body?: RawRichBlock[] | null; seo?: Record<string, unknown> | null}

export async function getPosts(): Promise<{post: Post; seo: PageSeo}[]> {
	const raw = (await sanityClient.fetch(POSTS_QUERY)) as RawPost[] | null
	return (raw ?? []).flatMap((item) => {
		const summary = postFrom(item)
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
		return [{post: {...summary, body, paragraphs: richTextParagraphs(body)}, seo}]
	})
}
