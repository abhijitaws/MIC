import {documentInternationalization} from '@sanity/document-internationalization'
import {defineConfig, defineSingleton, type InitialValueResolverContext} from 'sanity'
import {internationalizedArray} from 'sanity-plugin-internationalized-array'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {
  API_VERSION,
  BASE_LANGUAGE,
  isTranslatedSingleton,
  languages,
  otherLanguages,
  singletonId,
  TRANSLATED_SINGLETONS,
  TRANSLATED_TYPES,
} from './i18n'
import {schemaTypes} from './schemaTypes'
import {structure} from './structure'

type Singleton = {
  documentId: string
  schemaType: string
  title: string
  allowNonSingletonDocuments?: boolean
  initialValue?:
    | Record<string, unknown>
    | ((params: unknown, context: InitialValueResolverContext) => Promise<Record<string, unknown>>)
}

const baseSingletons: Singleton[] = [
  {
    documentId: 'home',
    schemaType: 'page',
    title: 'Home',
    allowNonSingletonDocuments: true,
    initialValue: {
      title: 'Home',
      pageBuilder: [
        {
          _key: 'hero',
          _type: 'hero',
          autoplaySeconds: 7,
          slides: [
            {
              _key: 'sourcing',
              heading: 'Sourcing the technology industries build on',
              text: "Latin America's largest authorized AMD distributor, pairing deep in-stock inventory with fast, region-wide delivery.",
              navTitle: 'Sourcing',
              navText: 'Find the parts you need',
              primaryButton: {label: 'Explore More', href: '/products'},
              secondaryButton: {label: 'Optional Secondary Button', href: '/services'},
              featured: {
                title: 'DRF4580L Small-Form Factor Direct RF Subsystem',
                href: '/products',
              },
            },
            {
              _key: 'inventory',
              heading: 'Inventory Management',
              text: 'Real-time stock levels',
              navTitle: 'Inventory Management',
              navText: 'Real-time stock levels',
              primaryButton: {label: 'Explore More', href: '/products'},
            },
            {
              _key: 'bom',
              heading: 'Bill of Materials',
              text: 'Upload a BOM, get a quote',
              navTitle: 'Bill of Materials',
              navText: 'Upload a BOM, get a quote',
              primaryButton: {label: 'Explore More', href: '/products'},
            },
          ],
        },
      ],
    },
  },
  {
    documentId: 'notFound',
    schemaType: 'page',
    title: '404',
    allowNonSingletonDocuments: true,
    initialValue: {
      title: 'Page not found',
      pageBuilder: [
        {
          _key: 'banner',
          _type: 'section',
          name: '404 banner',
          width: 'boxed',
          height: 75,
          display: 'flex',
          verticalAlign: 'center',
          defaultGradient: true,
          content: [
            {
              _key: 'heading',
              _type: 'heading',
              text: '404 – Sorry, this page doesn’t exist',
              level: 'h1',
              textColor: '#ffffff',
            },
            {
              _key: 'actions',
              _type: 'buttons',
              layout: 'row',
              horizontalAlign: 'start',
              items: [
                {
                  _key: 'home',
                  _type: 'button',
                  label: 'Go to Home Page',
                  href: '/',
                  openInNewTab: false,
                  variant: 'colorFill',
                },
                {
                  _key: 'contact',
                  _type: 'button',
                  label: 'Contact Us',
                  href: '/contact-us',
                  openInNewTab: false,
                  variant: 'altOutline',
                },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    documentId: 'header',
    schemaType: 'header',
    title: 'Header',
    initialValue: {
      phone: '+1 (800) 985-9279',
      callToAction: {
        label: 'Request a Quote',
        href: '/request-a-quote',
      },
    },
  },
  {
    documentId: 'navigation',
    schemaType: 'navigation',
    title: 'Navigation',
  },
  {
    documentId: 'footer',
    schemaType: 'footer',
    title: 'Footer',
    initialValue: {
      newsletter: {
        heading: 'Get the latest industry\nnews from MIC',
        prompt: 'Enter your email address to stay connected',
        placeholder: 'Enter Email Address',
      },
      columns: [
        {
          _key: 'company',
          title: 'Company',
          links: [
            {_key: 'about', label: 'About Us', href: '/about', highlight: false},
            {_key: 'leadership', label: 'Leadership', href: '/leadership', highlight: false},
            {_key: 'careers', label: 'Careers', href: '/careers', highlight: false},
          ],
        },
        {
          _key: 'solutions',
          title: 'Solutions',
          links: [
            {_key: 'products', label: 'Products', href: '/products', highlight: false},
            {_key: 'services', label: 'Services', href: '/services', highlight: false},
            {_key: 'industries', label: 'Industries', href: '/industries', highlight: false},
          ],
        },
      ],
      contact: {
        email: 'sales@falconelec.com',
        phone: '1-800-444-4744',
        address: '47 Mall Drive, Suite 5\nCommack, NY 11725',
      },
      meeting: {
        label: 'Schedule a Meeting',
        href: '/schedule-a-meeting',
      },
      copyright: '© 2026 Micro Informatica',
      legal: [
        {_key: 'privacy', label: 'Privacy Policy', href: '/privacy-policy'},
        {_key: 'terms', label: 'Terms of Use', href: '/terms-of-use'},
        {_key: 'cookies', label: 'Cookie Policy', href: '/cookie-policy'},
      ],
    },
  },
  {
    documentId: 'postSettings',
    schemaType: 'postSettings',
    title: 'Post settings',
  },
  {
    documentId: 'headerScript',
    schemaType: 'headerScript',
    title: 'Header scripts',
  },
  {
    documentId: 'footerScript',
    schemaType: 'footerScript',
    title: 'Footer scripts',
  },
]

// A new translation of a singleton starts as a copy of the English content.
function translatedSingleton(base: Singleton, language: {id: string; title: string}): Singleton {
  return {
    ...base,
    documentId: singletonId(base.documentId, language.id),
    title: `${base.title} (${language.title})`,
    initialValue: async (_params, {getClient}) => {
      const source = await getClient({apiVersion: API_VERSION}).getDocument(base.documentId)
      const content = Object.fromEntries(
        Object.entries(source ?? {}).filter(([key]) => !key.startsWith('_')),
      )
      const fallback = typeof base.initialValue === 'object' ? base.initialValue : {}
      return {...(source ? content : fallback), language: language.id}
    },
  }
}

const singletons = baseSingletons.flatMap((base) => {
  if (!TRANSLATED_SINGLETONS.includes(base.documentId)) return [defineSingleton(base)]
  const english = {
    ...base,
    initialValue: {
      ...(typeof base.initialValue === 'object' ? base.initialValue : {}),
      language: BASE_LANGUAGE,
    },
  }
  return [english, ...otherLanguages.map((language) => translatedSingleton(base, language))].map(
    (singleton) => defineSingleton(singleton),
  )
})

export default defineConfig({
  name: 'default',
  title: 'MIC',

  projectId: '0hjsd9hx',
  dataset: 'production',

  plugins: [
    structureTool({structure}),
    visionTool(),
    documentInternationalization({
      supportedLanguages: languages,
      schemaTypes: TRANSLATED_TYPES,
      apiVersion: API_VERSION,
      weakReferences: true,
      // Singletons have one fixed document per language in the sidebar.
      hideLanguageFilter: ({documentId}) => isTranslatedSingleton(documentId),
    }),
    internationalizedArray({
      languages: otherLanguages,
      fieldTypes: ['string'],
      languageDisplay: 'titleAndCode',
    }),
  ],

  document: {
    singletons,
    // Offer one English entry per type; translations are created from the document.
    newDocumentOptions: (prev, {creationContext}) =>
      prev.filter((item) => {
        if (creationContext.type !== 'global') return true
        if (TRANSLATED_TYPES.includes(item.templateId)) return false
        return !TRANSLATED_TYPES.some((type) =>
          otherLanguages.some((language) => item.templateId === `${type}-${language.id}`),
        )
      }),
  },

  schema: {
    types: schemaTypes,
  },
})
