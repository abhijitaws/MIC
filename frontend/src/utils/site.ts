import {defineQuery} from 'groq'
import {sanityClient} from 'sanity:client'
import {DEFAULT_LOCALE, translate, type Locale} from './i18n'
import {pickSingleton, singletonIds} from './translations'

const SITE_QUERY = defineQuery(`
{
  "header": *[_id in $headerIds]{
    _id,
    phone,
    logo{
      alt,
      "url": asset->url
    },
    callToAction{
      label,
      href
    }
  },
  "footer": *[_id in $footerIds]{
    _id,
    logo{
      alt,
      "url": asset->url
    },
    newsletter{
      heading,
      prompt,
      placeholder
    },
    columns[]{
      _key,
      title,
      links[]{
        _key,
        label,
        href,
        highlight
      }
    },
    contact{
      email,
      phone,
      address
    },
    meeting{
      label,
      href
    },
    social{
      linkedin,
      x,
      facebook,
      instagram
    },
    copyright,
    legal[]{
      _key,
      label,
      href
    }
  },
  "headerScripts": *[_id == "headerScript"][0].scripts[]{
    _key,
    code
  },
  "footerScripts": *[_id == "footerScript"][0].scripts[]{
    _key,
    code
  }
}
`)

export type HeaderContent = {
  logo: {url: string; alt: string} | null
  phone: string
  callToAction: {label: string; href: string} | null
}

export type FooterLink = {
  _key: string
  label: string
  href: string
  highlight?: boolean
}

export type FooterColumn = {
  _key: string
  title: string
  links: FooterLink[]
}

export type FooterContent = {
  logo: {url: string; alt: string} | null
  newsletter: {heading: string; prompt: string; placeholder: string}
  columns: FooterColumn[]
  contact: {email: string; phone: string; address: string}
  meeting: {label: string; href: string} | null
  social: {linkedin: string; x: string; facebook: string; instagram: string}
  copyright: string
  legal: FooterLink[]
}

export type SiteContent = {
  header: HeaderContent
  footer: FooterContent
  headerScripts: string
  footerScripts: string
}

type RawLogo = {alt?: unknown; url?: unknown} | null
type RawAction = {label?: unknown; href?: unknown} | null
type RawHeader = {_id?: unknown; phone?: unknown; logo?: RawLogo; callToAction?: RawAction} | null
type RawLink = {_key?: unknown; label?: unknown; href?: unknown; highlight?: unknown} | null
type RawColumn = {_key?: unknown; title?: unknown; links?: RawLink[] | null} | null
type RawFooter = {
  _id?: unknown
  logo?: RawLogo
  newsletter?: {heading?: unknown; prompt?: unknown; placeholder?: unknown} | null
  columns?: RawColumn[] | null
  contact?: {email?: unknown; phone?: unknown; address?: unknown} | null
  meeting?: {label?: unknown; href?: unknown} | null
  social?: {linkedin?: unknown; x?: unknown; facebook?: unknown; instagram?: unknown} | null
  copyright?: unknown
  legal?: RawLink[] | null
} | null
type RawScript = {code?: unknown} | null
type RawSite = {
  header?: NonNullable<RawHeader>[] | null
  footer?: NonNullable<RawFooter>[] | null
  headerScripts?: RawScript[] | null
  footerScripts?: RawScript[] | null
} | null

const headerFallback: HeaderContent = {
  logo: null,
  phone: '+1 (800) 985-9279',
  callToAction: {label: 'Request a Quote', href: '/request-a-quote'},
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function headerFrom(raw: RawHeader): HeaderContent {
  if (!raw) return headerFallback

  const logoUrl = text(raw.logo?.url)
  const label = text(raw.callToAction?.label)
  const href = text(raw.callToAction?.href)

  return {
    logo: logoUrl ? {url: logoUrl, alt: text(raw.logo?.alt) || 'MIC'} : null,
    phone: text(raw.phone),
    callToAction: label && href ? {label, href} : null,
  }
}

const footerFallback: FooterContent = {
  logo: null,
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
        {_key: 'about', label: 'About Us', href: '/about'},
        {_key: 'leadership', label: 'Leadership', href: '/leadership'},
        {_key: 'careers', label: 'Careers', href: '/careers'},
      ],
    },
    {
      _key: 'solutions',
      title: 'Solutions',
      links: [
        {_key: 'products', label: 'Products', href: '/products'},
        {_key: 'services', label: 'Services', href: '/services'},
        {_key: 'industries', label: 'Industries', href: '/industries'},
      ],
    },
  ],
  contact: {
    email: 'sales@falconelec.com',
    phone: '1-800-444-4744',
    address: '47 Mall Drive, Suite 5\nCommack, NY 11725',
  },
  meeting: {label: 'Schedule a Meeting', href: '/schedule-a-meeting'},
  social: {linkedin: '', x: '', facebook: '', instagram: ''},
  copyright: '© 2026 Micro Informatica',
  legal: [
    {_key: 'privacy', label: 'Privacy Policy', href: '/privacy-policy'},
    {_key: 'terms', label: 'Terms of Use', href: '/terms-of-use'},
    {_key: 'cookies', label: 'Cookie Policy', href: '/cookie-policy'},
  ],
}

function linksFrom(items: RawLink[] | null | undefined): FooterLink[] {
  return (items ?? []).flatMap((link) => {
    const label = text(link?.label)
    const href = text(link?.href)
    if (typeof link?._key !== 'string' || !label || !href) return []
    return [{_key: link._key, label, href, highlight: link.highlight === true}]
  })
}

function footerFrom(raw: RawFooter): FooterContent {
  if (!raw) return footerFallback

  const columns = (raw.columns ?? []).flatMap((column) => {
    const title = text(column?.title)
    if (typeof column?._key !== 'string' || !title) return []
    return [{_key: column._key, title, links: linksFrom(column.links)}]
  })
  const logoUrl = text(raw.logo?.url)
  const meetingLabel = text(raw.meeting?.label)
  const meetingHref = text(raw.meeting?.href)
  const social = {
    linkedin: text(raw.social?.linkedin),
    x: text(raw.social?.x),
    facebook: text(raw.social?.facebook),
    instagram: text(raw.social?.instagram),
  }

  return {
    logo: logoUrl ? {url: logoUrl, alt: text(raw.logo?.alt) || 'MIC'} : null,
    newsletter: {
      heading: text(raw.newsletter?.heading) || footerFallback.newsletter.heading,
      prompt: text(raw.newsletter?.prompt) || footerFallback.newsletter.prompt,
      placeholder: text(raw.newsletter?.placeholder) || footerFallback.newsletter.placeholder,
    },
    columns: columns.length > 0 ? columns : footerFallback.columns,
    contact: {
      email: text(raw.contact?.email) || footerFallback.contact.email,
      phone: text(raw.contact?.phone) || footerFallback.contact.phone,
      address: text(raw.contact?.address) || footerFallback.contact.address,
    },
    meeting: meetingLabel && meetingHref ? {label: meetingLabel, href: meetingHref} : footerFallback.meeting,
    social: Object.values(social).some(Boolean) ? social : footerFallback.social,
    copyright: text(raw.copyright) || footerFallback.copyright,
    legal: linksFrom(raw.legal).length > 0 ? linksFrom(raw.legal) : footerFallback.legal,
  }
}

function scriptsFrom(items: RawScript[] | null | undefined) {
  return (items ?? [])
    .map((item) => text(item?.code))
    .filter(Boolean)
    .join('\n')
}

export function phoneHref(phone: string) {
  const value = phone.replace(/[^\d+]/g, '')
  return value ? `tel:${value}` : undefined
}

export async function getSite(locale: Locale = DEFAULT_LOCALE): Promise<SiteContent> {
  const site = (await sanityClient.fetch(SITE_QUERY, {
    headerIds: singletonIds('header', locale),
    footerIds: singletonIds('footer', locale),
  })) as RawSite
  const footer = footerFrom(pickSingleton(site?.footer, 'footer', locale))

  return {
    header: headerFrom(pickSingleton(site?.header, 'header', locale)),
    footer: {
      ...footer,
      newsletter: {
        heading: translate(locale, footer.newsletter.heading),
        prompt: translate(locale, footer.newsletter.prompt),
        placeholder: translate(locale, footer.newsletter.placeholder),
      },
    },
    headerScripts: scriptsFrom(site?.headerScripts),
    footerScripts: scriptsFrom(site?.footerScripts),
  }
}
