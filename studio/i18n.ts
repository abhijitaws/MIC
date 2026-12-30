import {defineField, getPublishedId, type SlugIsUniqueValidator} from 'sanity'

// Keep in sync with frontend/src/utils/i18n.ts, functions/auto-translate/config.ts and sanity.blueprint.ts.
export const languages = [
  {id: 'en', title: 'English'},
  {id: 'es', title: 'Spanish'},
  {id: 'pt-BR', title: 'Portuguese (Brazil)'},
  {id: 'pt', title: 'Portuguese'},
]

export const BASE_LANGUAGE = 'en'
export const otherLanguages = languages.filter((language) => language.id !== BASE_LANGUAGE)

export const TRANSLATED_TYPES = ['page', 'post', 'leader', 'leadership']
export const TRANSLATED_SINGLETONS = [
  'home',
  'notFound',
  'header',
  'navigation',
  'footer',
  'postSettings',
]

export const API_VERSION = '2026-02-01'

// English keeps the original document ID; other languages add a suffix, e.g. home-es.
export function singletonId(base: string, language: string) {
  return language === BASE_LANGUAGE ? base : `${base}-${language.toLowerCase()}`
}

export function singletonIds(bases: string[] = TRANSLATED_SINGLETONS) {
  return bases.flatMap((base) => languages.map((language) => singletonId(base, language.id)))
}

export function isTranslatedSingleton(id: string | undefined, bases?: string[]) {
  return Boolean(id) && singletonIds(bases).includes(getPublishedId(id!))
}

export function languageOf(document: object | undefined | null) {
  const language = (document as {language?: unknown} | undefined)?.language
  return typeof language === 'string' && language ? language : BASE_LANGUAGE
}

// Documents created before translations existed have no language and count as English.
export const LANGUAGE_FILTER = `coalesce(language, "${BASE_LANGUAGE}") == $language`

export function languageLabel(language: unknown) {
  return languageOf({language}).toUpperCase()
}

export function languagePrefix(language: unknown) {
  const id = languageOf({language})
  return id === BASE_LANGUAGE ? '' : `/${id.toLowerCase()}`
}

export const languageField = defineField({
  name: 'language',
  type: 'string',
  readOnly: true,
  hidden: true,
})

export function uniqueSlugPerLanguage(types: string[]): SlugIsUniqueValidator {
  return async (slug, context) => {
    const document = context.document
    if (!document) return true
    const client = context.getClient({apiVersion: API_VERSION})
    const existing = await client.fetch<number>(
      `count(*[_type in $types && slug.current == $slug && ${LANGUAGE_FILTER} && !sanity::versionOf($id)])`,
      {types, slug, id: getPublishedId(document._id), language: languageOf(document)},
    )
    return existing === 0
  }
}
