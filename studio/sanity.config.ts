import {defineConfig, defineSingleton} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import {structure} from './structure'

const singletons = [
  defineSingleton({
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
  }),
  defineSingleton({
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
  }),
  defineSingleton({
    documentId: 'navigation',
    schemaType: 'navigation',
    title: 'Navigation',
  }),
  defineSingleton({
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
  }),
  defineSingleton({
    documentId: 'headerScript',
    schemaType: 'headerScript',
    title: 'Header scripts',
  }),
  defineSingleton({
    documentId: 'footerScript',
    schemaType: 'footerScript',
    title: 'Footer scripts',
  }),
]

export default defineConfig({
  name: 'default',
  title: 'MIC',

  projectId: '0hjsd9hx',
  dataset: 'production',

  plugins: [structureTool({structure}), visionTool()],

  document: {
    singletons,
  },

  schema: {
    types: schemaTypes,
  },
})
