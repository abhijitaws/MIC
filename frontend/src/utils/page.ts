import {defineQuery} from 'groq'
import {sanityClient} from 'sanity:client'
import {contentFrom, type ContentBlock, type PostGridBlock} from './content'

const textStyle = `
  textColor,
  fontFamily,
  desktop,
  tablet,
  mobile,
  marginTop,
  marginBottom,
  maxWidth,
  showOnDesktop,
  showOnTablet,
  showOnMobile
`

const imageFields = `
  alt,
  caption,
  "url": asset->url,
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height
`

const imageBlock = `
  _type == "imageBlock" => {
    image{ ${imageFields} },
    mobileImage{ ${imageFields} },
    showCaption,
    isFullWidth,
    align,
    href,
    openInNewTab,
    maxWidth,
    marginTop,
    marginBottom,
    borderRadius,
    showOnDesktop,
    showOnTablet,
    showOnMobile
  }
`

const contactFormBlock = `
  _type == "contactForm" => {
    firstName{ label, placeholder },
    lastName{ label, placeholder },
    email{ label, placeholder },
    phone{ label, placeholder },
    company{ label, placeholder },
    region{ label, placeholder },
    regions,
    message{ label, placeholder },
    submitLabel,
    privacyText,
    privacyLabel,
    privacyHref,
    submitUrl,
    successMessage,
    errorMessage,
    backgroundColor,
    paddingTop,
    paddingRight,
    paddingBottom,
    paddingLeft,
    marginTop,
    marginBottom,
    showOnDesktop,
    showOnTablet,
    showOnMobile
  }
`

const leafBlocks = `
  _type == "heading" || _type == "paragraph" || _type == "eyebrow" => {
    text,
    level,
    ${textStyle}
  },
  _type == "button" => {
    label,
    href,
    openInNewTab,
    variant,
    minWidth
  },
  _type == "logoMarquee" => {
    backgroundColor,
    backgroundImage{ alt, "url": asset->url },
    paddingTop,
    paddingRight,
    paddingBottom,
    paddingLeft,
    marginTop,
    marginBottom,
    speed,
    logos[]{ _key, alt, "url": asset->url }
  },
  _type == "featuredProduct" => {
    eyebrow,
    heading,
    backgroundColor,
    paddingTop,
    paddingRight,
    paddingBottom,
    paddingLeft,
    marginTop,
    marginBottom,
    showOnDesktop,
    showOnTablet,
    showOnMobile,
    products[]{
      _key,
      title,
      text,
      buttonLabel,
      href,
      image{ alt, "url": asset->url },
      logo{ alt, "url": asset->url }
    }
  },
  _type == "list" => {
    kind,
    items[]{ _key, text },
    ${textStyle}
  },
  ${imageBlock},
  ${contactFormBlock}
`

const leadershipFields = `
  _id,
  name,
  role,
  "slug": slug.current,
  bio,
  photo{ alt, "url": asset->url }
`

const leadershipGridBlock = `
  _type == "leadershipGrid" => {
    source,
    orderBy,
    columnsDesktop,
    columnsTablet,
    columnsMobile,
    backgroundColor,
    paddingTop,
    paddingRight,
    paddingBottom,
    paddingLeft,
    marginTop,
    marginBottom,
    showOnDesktop,
    showOnTablet,
    showOnMobile,
    "leaders": select(
      source == "manual" || (!defined(source) && count(leaders) > 0) => leaders[]->{ ${leadershipFields} },
      orderBy == "nameAsc" => *[_type in ["leader", "leadership"] && defined(slug.current)] | order(name asc) {
        ${leadershipFields}
      },
      orderBy == "nameDesc" => *[_type in ["leader", "leadership"] && defined(slug.current)] | order(name desc) {
        ${leadershipFields}
      },
      *[_type in ["leader", "leadership"] && defined(slug.current)] | order(coalesce(order, 9999) asc, name asc) {
        ${leadershipFields}
      }
    )
  }
`

export const postFields = `
  _id,
  title,
  "slug": slug.current,
  "date": coalesce(publishedAt, _createdAt),
  excerpt,
  "summary": select(defined(excerpt) => null, pt::text(body)),
  category->{ _id, title, "slug": slug.current },
  image{ alt, hotspot{ x, y }, "url": asset->url }
`

const postGridBlock = `
  _type == "postGrid" => {
    eyebrow,
    heading,
    level,
    source,
    orderBy,
    "categories": categories[]._ref,
    showFeatured,
    featuredPost->{ ${postFields} },
    showFilters,
    allLabel,
    postsPerPage,
    showPagination,
    columnsDesktop,
    columnsTablet,
    columnsMobile,
    headerBackgroundColor,
    backgroundColor,
    paddingTop,
    paddingRight,
    paddingBottom,
    paddingLeft,
    marginTop,
    marginBottom,
    showOnDesktop,
    showOnTablet,
    showOnMobile,
    "totalPosts": count(*[_type == "post" && defined(slug.current)]),
    "posts": select(
      source == "manual" => posts[]->{ ${postFields} },
      *[_type == "post" && defined(slug.current)] | order(coalesce(publishedAt, _createdAt) desc, _createdAt desc) {
        ${postFields}
      }
    )
  }
`

const interactiveMapBlock = `
  _type == "interactiveMap" => {
    eyebrow,
    heading,
    text,
    primaryButton{ label, href },
    secondaryButton{ label, href },
    backgroundColor,
    paddingTop,
    paddingRight,
    paddingBottom,
    paddingLeft,
    marginTop,
    marginBottom,
    showOnDesktop,
    showOnTablet,
    showOnMobile,
    pins[]{ _key, title, places, x, y }
  }
`

const layoutFields = `
  backgroundColor,
  paddingTop,
  paddingRight,
  paddingBottom,
  paddingLeft,
  marginTop,
  marginBottom,
  minHeight,
  showOnDesktop,
  showOnTablet,
  showOnMobile
`

const columnFields = `
  name,
  spanColumns,
  spanRows,
  width,
  contentLayout,
  verticalAlign,
  horizontalAlign,
  stackOrder,
  borderColor,
  borderWidth,
  radius,
  href,
  openInNewTab,
  ${layoutFields}
`

const buttonsBlock = `
  _type == "buttons" => {
    layout,
    horizontalAlign,
    tabletAlign,
    mobileAlign,
    marginTop,
    marginBottom,
    items[]{
      _key,
      _type,
      label,
      href,
      openInNewTab,
      variant,
      minWidth
    }
  }
`

const maximumWidthBlock = `
  _type == "maximumWidth" => {
    name,
    maxWidth,
    horizontalAlign,
    showOnDesktop,
    showOnTablet,
    showOnMobile,
    content[]{
      _key,
      _type,
      ${leafBlocks},
      ${buttonsBlock}
    }
  }
`

const columnsBlock = `
  _type == "columns" => {
    name,
    layout,
    count,
    columnGap,
    rowGap,
    verticalAlign,
    horizontalAlign,
    ${layoutFields},
    columns[]{
      _key,
      _type,
      ${columnFields},
      content[]{
        _key,
        _type,
        ${leafBlocks},
        ${buttonsBlock},
        ${leadershipGridBlock}, ${postGridBlock},
        ${maximumWidthBlock},
        _type == "columns" => {
          name,
          layout,
          count,
          columnGap,
          rowGap,
          verticalAlign,
          horizontalAlign,
          ${layoutFields},
          columns[]{
            _key,
            _type,
            ${columnFields},
            content[]{
              _key,
              _type,
              ${leafBlocks},
              ${buttonsBlock},
              ${leadershipGridBlock}, ${postGridBlock},
              ${maximumWidthBlock}
            }
          }
        }
      }
    }
  }
`

const pageBuilderProjection = `
    pageBuilder[]{
      _key,
      _type,
      _type == "hero" => {
        autoplaySeconds,
        slides[]{
          _key,
          heading,
          text,
          navTitle,
          navText,
          primaryButton{ label, href },
          secondaryButton{ label, href },
          image{ alt, "url": asset->url },
          featured{
            title,
            href,
            image{ alt, "url": asset->url },
            logo{ alt, "url": asset->url }
          }
        }
      },
      _type == "heading" || _type == "paragraph" || _type == "eyebrow" => {
        text,
        level,
        textColor,
        fontFamily,
        desktop,
        tablet,
        mobile,
        marginTop,
        marginBottom,
        maxWidth,
        showOnDesktop,
        showOnTablet,
        showOnMobile
      },
      _type == "button" => {
        label,
        href,
        openInNewTab,
        variant,
        minWidth
      },
      ${imageBlock},
      _type == "logoMarquee" => {
        backgroundColor,
        backgroundImage{ alt, "url": asset->url },
        paddingTop,
        paddingRight,
        paddingBottom,
        paddingLeft,
        marginTop,
        marginBottom,
        speed,
        logos[]{ _key, alt, "url": asset->url }
      },
      _type == "featuredProduct" => {
        eyebrow,
        heading,
        backgroundColor,
        paddingTop,
        paddingRight,
        paddingBottom,
        paddingLeft,
        marginTop,
        marginBottom,
        showOnDesktop,
        showOnTablet,
        showOnMobile,
        products[]{
          _key,
          title,
          text,
          buttonLabel,
          href,
          image{ alt, "url": asset->url },
          logo{ alt, "url": asset->url }
        }
      },
      _type == "productList" => {
        eyebrow,
        heading,
        backgroundColor,
        paddingTop,
        paddingRight,
        paddingBottom,
        paddingLeft,
        marginTop,
        marginBottom,
        showOnDesktop,
        showOnTablet,
        showOnMobile,
        items[]{ _key, title }
      },
      ${leadershipGridBlock}, ${postGridBlock},
      ${contactFormBlock},
      ${interactiveMapBlock},
      ${columnsBlock},
      ${buttonsBlock},
      ${maximumWidthBlock},
      _type == "section" => {
        anchor,
        width,
        height,
        display,
        verticalAlign,
        backgroundColor,
        backgroundGradient,
        defaultGradient,
        backgroundImage{ alt, "url": asset->url },
        paddingTop,
        paddingRight,
        paddingBottom,
        paddingLeft,
        marginTop,
        marginBottom,
        minHeight,
        showOnDesktop,
        showOnTablet,
        showOnMobile,
        content[]{
          _key,
          _type,
          _type == "heading" || _type == "paragraph" || _type == "eyebrow" => {
            text,
            level,
            textColor,
            fontFamily,
            desktop,
            tablet,
            mobile,
            marginTop,
            marginBottom,
            maxWidth,
            showOnDesktop,
            showOnTablet,
            showOnMobile
          },
          _type == "button" => {
            label,
            href,
            openInNewTab,
            variant,
            minWidth
          },
          ${imageBlock},
          _type == "logoMarquee" => {
            backgroundColor,
            backgroundImage{ alt, "url": asset->url },
            paddingTop,
            paddingRight,
            paddingBottom,
            paddingLeft,
            marginTop,
            marginBottom,
            speed,
            logos[]{ _key, alt, "url": asset->url }
          },
          _type == "featuredProduct" => {
            eyebrow,
            heading,
            backgroundColor,
            paddingTop,
            paddingRight,
            paddingBottom,
            paddingLeft,
            marginTop,
            marginBottom,
            showOnDesktop,
            showOnTablet,
            showOnMobile,
            products[]{
              _key,
              title,
              text,
              buttonLabel,
              href,
              image{ alt, "url": asset->url },
              logo{ alt, "url": asset->url }
            }
          },
          _type == "productList" => {
            eyebrow,
            heading,
            backgroundColor,
            paddingTop,
            paddingRight,
            paddingBottom,
            paddingLeft,
            marginTop,
            marginBottom,
            showOnDesktop,
            showOnTablet,
            showOnMobile,
            items[]{ _key, title }
          },
          ${leadershipGridBlock}, ${postGridBlock},
          ${contactFormBlock},
          ${interactiveMapBlock},
          ${columnsBlock},
          ${buttonsBlock},
          ${maximumWidthBlock},
          _type == "list" => {
            kind,
            items[]{ _key, text },
            textColor,
            fontFamily,
            desktop,
            tablet,
            mobile,
            marginTop,
            marginBottom,
            maxWidth,
            showOnDesktop,
            showOnTablet,
            showOnMobile
          }
        }
      },
      _type == "list" => {
        kind,
        items[]{ _key, text },
        textColor,
        fontFamily,
        desktop,
        tablet,
        mobile,
        marginTop,
        marginBottom,
        maxWidth,
        showOnDesktop,
        showOnTablet,
        showOnMobile
      }
    }
`

const seoProjection = `
  seo{
    title,
    description,
    noIndex,
    image{
      alt,
      "url": asset->url
    }
  }
`

const HOME_QUERY = defineQuery(`
  *[_id == "home"][0]{
    title,
    ${seoProjection},
    ${pageBuilderProjection}
  }
`)

const PAGES_QUERY = defineQuery(`
  *[_type == "page" && !(_id in ["home", "notFound"])]{
    title,
    "slug": slug.current,
    ${seoProjection},
    ${pageBuilderProjection}
  }
`)

const POST_SETTINGS_QUERY = defineQuery(`
  *[_id == "postSettings"][0]{
    backLabel,
    showShare,
    listingPage->{ _id, title, "slug": slug.current },
    ${pageBuilderProjection}
  }
`)

const NOT_FOUND_QUERY = defineQuery(`
  *[_id == "notFound"][0]{
    title,
    ${seoProjection},
    ${pageBuilderProjection}
  }
`)

export type HeroButton = {label: string; href: string}

export type HeroFeatured = {
  title: string
  href: string
  imageUrl: string
  imageAlt: string
  logoUrl: string
  logoAlt: string
}

export type HeroSlide = {
  _key: string
  heading: string
  text: string
  navTitle: string
  navText: string
  imageUrl: string
  imageAlt: string
  primaryButton: HeroButton | null
  secondaryButton: HeroButton | null
  featured: HeroFeatured | null
}

export type HeroBlock = {
  _key: string
  _type: 'hero'
  autoplaySeconds: number
  slides: HeroSlide[]
}

export type PageBlock = HeroBlock | ContentBlock

type RawImage = {alt?: unknown; url?: unknown} | null
type RawButton = {label?: unknown; href?: unknown} | null
type RawFeatured = {title?: unknown; href?: unknown; image?: RawImage; logo?: RawImage} | null
type RawSlide = {
  _key?: unknown
  heading?: unknown
  text?: unknown
  navTitle?: unknown
  navText?: unknown
  image?: RawImage
  primaryButton?: RawButton
  secondaryButton?: RawButton
  featured?: RawFeatured
} | null
type RawBlock = {_key?: unknown; _type?: unknown; autoplaySeconds?: unknown; slides?: RawSlide[] | null} | null

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function buttonFrom(value: RawButton): HeroButton | null {
  const label = text(value?.label)
  const href = text(value?.href)
  return label && href ? {label, href} : null
}

const fallbackSlides: HeroSlide[] = [
  {
    _key: 'sourcing',
    heading: 'Sourcing the technology industries build on',
    text: "Latin America's largest authorized AMD distributor, pairing deep in-stock inventory with fast, region-wide delivery.",
    navTitle: 'Sourcing',
    navText: 'Find the parts you need',
    imageUrl: '',
    imageAlt: 'AMD hardware',
    primaryButton: {label: 'Explore More', href: '/products'},
    secondaryButton: {label: 'Optional Secondary Button', href: '/services'},
    featured: {
      title: 'DRF4580L Small-Form Factor Direct RF Subsystem',
      href: '/products',
      imageUrl: '',
      imageAlt: 'AMD EPYC processor',
      logoUrl: '',
      logoAlt: 'AMD',
    },
  },
  {
    _key: 'inventory',
    heading: 'Inventory Management',
    text: 'Real-time stock levels across the region.',
    navTitle: 'Inventory Management',
    navText: 'Real-time stock levels',
    imageUrl: '',
    imageAlt: 'AMD hardware',
    primaryButton: {label: 'Explore More', href: '/products'},
    secondaryButton: null,
    featured: null,
  },
  {
    _key: 'bom',
    heading: 'Bill of Materials',
    text: 'Upload a BOM, get a quote.',
    navTitle: 'Bill of Materials',
    navText: 'Upload a BOM, get a quote',
    imageUrl: '',
    imageAlt: 'AMD hardware',
    primaryButton: {label: 'Explore More', href: '/products'},
    secondaryButton: null,
    featured: null,
  },
]

function slideFrom(slide: RawSlide): HeroSlide | null {
  const heading = text(slide?.heading)
  const navTitle = text(slide?.navTitle)
  if (typeof slide?._key !== 'string' || !heading || !navTitle) return null
  const featuredTitle = text(slide.featured?.title)
  const featuredHref = text(slide.featured?.href)
  return {
    _key: slide._key,
    heading,
    text: text(slide.text),
    navTitle,
    navText: text(slide.navText),
    imageUrl: text(slide.image?.url),
    imageAlt: text(slide.image?.alt),
    primaryButton: buttonFrom(slide.primaryButton ?? null),
    secondaryButton: buttonFrom(slide.secondaryButton ?? null),
    featured: featuredTitle
      ? {
          title: featuredTitle,
          href: featuredHref,
          imageUrl: text(slide.featured?.image?.url),
          imageAlt: text(slide.featured?.image?.alt),
          logoUrl: text(slide.featured?.logo?.url),
          logoAlt: text(slide.featured?.logo?.alt),
        }
      : null,
  }
}

function heroFrom(block: RawBlock): HeroBlock | null {
  if (block?._type !== 'hero' || typeof block._key !== 'string') return null
  const slides = (block.slides ?? []).flatMap((slide) => {
    const next = slideFrom(slide)
    return next ? [next] : []
  })
  if (slides.length === 0) return null
  const seconds = typeof block.autoplaySeconds === 'number' ? block.autoplaySeconds : 7
  return {_key: block._key, _type: 'hero', autoplaySeconds: seconds, slides}
}

function blocksFrom(pageBuilder: RawBlock[] | null | undefined): PageBlock[] {
  return (pageBuilder ?? []).flatMap((block): PageBlock[] => {
    const hero = heroFrom(block)
    if (hero) return [hero]
    const content = contentFrom(block)
    return content ? [content] : []
  })
}

export function pageSlug(title: string, slug?: string | null) {
  const source = (slug || title).trim().toLowerCase()
  return source.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

type RawSeo = {
  title?: unknown
  description?: unknown
  noIndex?: unknown
  image?: {alt?: unknown; url?: unknown} | null
}

type RawPage = {
  title?: unknown
  slug?: unknown
  seo?: RawSeo | null
  pageBuilder?: RawBlock[] | null
}

export type PageSeo = {
  title: string
  description: string
  imageUrl: string
  imageAlt: string
  noIndex: boolean
}

export type SitePage = {
  title: string
  slug: string
  seo: PageSeo
  blocks: PageBlock[]
}

function textValue(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function socialImageUrl(url: string) {
  if (!url) return ''
  return `${url}${url.includes('?') ? '&' : '?'}w=1200&h=630&fit=crop&auto=format`
}

export function seoFrom(
  page: {title?: unknown; seo?: RawSeo | null} | null | undefined,
  fallbackTitle: string,
  noIndex = false,
): PageSeo {
  const customTitle = textValue(page?.seo?.title)
  return {
    title: customTitle || fallbackTitle,
    description: textValue(page?.seo?.description),
    imageUrl: socialImageUrl(textValue(page?.seo?.image?.url)),
    imageAlt: textValue(page?.seo?.image?.alt),
    noIndex: noIndex || page?.seo?.noIndex === true,
  }
}

function sitePageFrom(page: RawPage): SitePage | null {
  const title = typeof page.title === 'string' ? page.title.trim() : ''
  const slug = pageSlug(title, typeof page.slug === 'string' ? page.slug : '')
  if (
    !title ||
    !slug ||
    slug === 'home' ||
    slug === 'sanity-test' ||
    slug === '404' ||
    slug === 'not-found' ||
    slug === 'search'
  ) {
    return null
  }
  return {title, slug, seo: seoFrom(page, `${title} | MIC`), blocks: blocksFrom(page.pageBuilder)}
}

export async function getHomePage(): Promise<{title: string; blocks: PageBlock[]; seo: PageSeo}> {
  const page = (await sanityClient.fetch(HOME_QUERY)) as RawPage | null
  const blocks = blocksFrom(page?.pageBuilder)
  return {
    title: textValue(page?.title) || 'Home',
    seo: seoFrom(page, 'MIC'),
    blocks: blocks.length > 0 ? blocks : [{_key: 'hero', _type: 'hero', autoplaySeconds: 7, slides: fallbackSlides}],
  }
}

export async function getPages(): Promise<SitePage[]> {
  const pages = (await sanityClient.fetch(PAGES_QUERY)) as RawPage[] | null
  return (pages ?? []).flatMap((page) => {
    const next = sitePageFrom(page)
    return next ? [next] : []
  })
}

export async function getPageBySlug(slug: string): Promise<SitePage | null> {
  const pages = await getPages()
  return pages.find((page) => page.slug === slug) ?? null
}

export function findPostGrid(blocks: (PageBlock | ContentBlock)[]): PostGridBlock | null {
  for (const block of blocks) {
    if (block._type === 'postGrid') return block
    if (block._type === 'section') {
      const found = findPostGrid(block.blocks)
      if (found) return found
    }
    if (block._type === 'columns') {
      for (const column of block.columns) {
        const found = findPostGrid(column.blocks)
        if (found) return found
      }
    }
  }
  return null
}

// The header overlays the first block, so a page that opens on a light post grid needs dark header text.
export function themeForBlocks(blocks: PageBlock[]): 'dark' | 'light' {
  const first = blocks[0]
  if (!first || !findPostGrid([first])) return 'dark'
  if (first._type === 'section' && (first.backgroundImage || first.backgroundGradient || first.defaultGradient)) {
    return 'dark'
  }
  const background = first._type === 'postGrid' ? first.headerBackgroundColor : 'backgroundColor' in first ? first.backgroundColor : null
  return background && ['#000d1d', '#000000', '#10243e', '#323232', '#414955'].includes(background.toLowerCase())
    ? 'dark'
    : 'light'
}

export async function getPostSettings() {
  const [raw, pages] = await Promise.all([
    sanityClient.fetch(POST_SETTINGS_QUERY) as Promise<{
      backLabel?: unknown
      showShare?: unknown
      listingPage?: {_id?: unknown; title?: unknown; slug?: unknown} | null
      pageBuilder?: RawBlock[] | null
    } | null>,
    getPages(),
  ])
  const chosen = raw?.listingPage
  const chosenSlug = chosen ? pageSlug(textValue(chosen.title), textValue(chosen.slug)) : ''
  const detected = pages.find((page) => findPostGrid(page.blocks))?.slug
  return {
    backLabel: textValue(raw?.backLabel) || 'Back to All News',
    backHref: chosen?._id === 'home' ? '/' : `/${chosenSlug || detected || 'news'}`,
    showShare: raw?.showShare !== false,
    blocks: blocksFrom(raw?.pageBuilder),
  }
}

export async function getNotFoundPage(): Promise<{title: string; seo: PageSeo; blocks: PageBlock[]} | null> {
  const page = (await sanityClient.fetch(NOT_FOUND_QUERY)) as RawPage | null
  const title = typeof page?.title === 'string' ? page.title.trim() : ''
  const blocks = blocksFrom(page?.pageBuilder)
  if (!title || blocks.length === 0) return null
  return {title, seo: seoFrom(page, `${title} | MIC`, true), blocks}
}
