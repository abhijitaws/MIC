import {defineMiddleware} from 'astro:middleware'
import {DEFAULT_LOCALE, splitPath} from './utils/i18n'
import {getTranslationIndex, linkMapper} from './utils/translations'

// Keeps every internal link on a translated page inside the same language.
export const onRequest = defineMiddleware(async (context, next) => {
	const {locale} = splitPath(context.url.pathname)
	const response = await next()
	const type = response.headers.get('content-type')
	if (locale === DEFAULT_LOCALE || (type && !type.includes('text/html'))) return response

	const map = linkMapper(await getTranslationIndex(), locale)
	const html = (await response.text()).replace(
		/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<a\s[^>]*>/gi,
		(tag) => {
			if (!/^<a\s/i.test(tag) || /\shreflang=/.test(tag)) return tag
			return tag.replace(/(\shref=")([^"]*)"/, (_, start: string, href: string) => `${start}${map(href)}"`)
		},
	)
	const headers = new Headers(response.headers)
	headers.delete('content-length')
	if (!type) headers.set('content-type', 'text/html')
	return new Response(html, {status: response.status, statusText: response.statusText, headers})
})
