// Keep languages and types in sync with studio/i18n.ts.

export const SCHEMA_ID = '_.schemas.default'

export const SOURCE_LANGUAGE = {id: 'en', title: 'English'}

export const TARGET_LANGUAGES = [
  {
    id: 'es',
    title: 'Spanish',
    style: 'Use neutral Latin American Spanish.',
  },
  {
    id: 'pt-BR',
    title: 'Brazilian Portuguese',
    style: 'Use Brazilian Portuguese spelling and vocabulary.',
  },
  {
    id: 'pt',
    title: 'European Portuguese',
    style: 'Use European Portuguese (Portugal) spelling and vocabulary, not Brazilian.',
  },
]

export type TargetLanguage = (typeof TARGET_LANGUAGES)[number]

export const DOCUMENT_TYPES = ['page', 'post', 'leader', 'leadership']
export const SINGLETON_TYPES = ['header', 'navigation', 'footer', 'postSettings']
export const SINGLETON_IDS = ['home', 'notFound', ...SINGLETON_TYPES]
export const ALL_TYPES = [...DOCUMENT_TYPES, ...SINGLETON_TYPES, 'category']

// Only these fields are translated. Everything else (links, colors, layout
// settings, names, slugs, contact details) is copied from English unchanged.
export const TEXT_FIELDS = new Set([
  'allLabel',
  'alt',
  'backLabel',
  'bio',
  'buttonLabel',
  'caption',
  'description',
  'errorMessage',
  'excerpt',
  'eyebrow',
  'heading',
  'label',
  'navText',
  'navTitle',
  'placeholder',
  'privacyLabel',
  'privacyText',
  'prompt',
  'role',
  'submitLabel',
  'successMessage',
  'text',
  'title',
])

export const TEXT_LIST_FIELDS = new Set(['places', 'regions'])

// Brand and product names that must stay as written.
export const PROTECTED_PHRASES = [
  'Micro Informatica',
  'MIC',
  'Brevan Electronics',
  'Brevan',
  'Falcon Electronics',
  'AMD',
  'EPYC',
]

export const STYLE_GUIDE =
  'This is the website of Micro Informatica, a B2B wholesale distributor of computer hardware and electronic components. ' +
  'Use a clear, professional tone and standard industry terminology. ' +
  'Keep company names, people names, brand names, product model numbers, email addresses, phone numbers and street addresses unchanged. ' +
  'Preserve line breaks and leading punctuation. Keep button and menu labels short.'
