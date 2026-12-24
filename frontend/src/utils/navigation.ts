import {defineQuery} from 'groq'
import {sanityClient} from 'sanity:client'

const NAVIGATION_QUERY = defineQuery(`
  *[_id == "navigation"][0]{
    items[]{
      _key,
      label,
      href,
      children[]{
        _key,
        label,
        href
      }
    }
  }
`)

export type NavChild = {
  _key: string
  label: string
  href: string
}

export type NavItem = {
  _key: string
  label: string
  href?: string
  children: NavChild[]
}

type RawChild = {_key?: unknown; label?: unknown; href?: unknown} | null
type RawItem = {_key?: unknown; label?: unknown; href?: unknown; children?: RawChild[] | null} | null

function isChild(item: RawChild): item is NavChild {
  return typeof item?._key === 'string' && typeof item.label === 'string' && typeof item.href === 'string'
}

export async function getNavigation(): Promise<NavItem[]> {
  const navigation = await sanityClient.fetch(NAVIGATION_QUERY)
  const items: RawItem[] = navigation?.items ?? []

  return items.flatMap((item) => {
    if (typeof item?._key !== 'string' || typeof item.label !== 'string') return []
    const children = (item.children ?? []).filter(isChild)
    if (typeof item.href !== 'string' && children.length === 0) return []
    return [
      {
        _key: item._key,
        label: item.label,
        href: typeof item.href === 'string' ? item.href : undefined,
        children,
      },
    ]
  })
}
