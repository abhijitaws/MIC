import {LinkIcon} from '@sanity/icons/Link'
import {MenuIcon} from '@sanity/icons/Menu'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {languageField, languageLabel} from '../i18n'

export function validateUrl(value: string | undefined) {
  if (!value) return true
  if (isAllowedHref(value)) return true
  return 'Use a path starting with /, a full http(s) URL, mailto:, or tel:'
}

function isAllowedHref(value: string) {
  if (value.startsWith('/') || /^https?:\/\//i.test(value)) return true
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+(?:\?[^\s]*)?$/i.test(value)) return true
  if (/^tel:\+?[0-9().\s-]{3,}$/i.test(value)) return true
  return false
}

export const navChild = defineType({
  name: 'navChild',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'label',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'href',
      type: 'string',
      title: 'URL',
      description: 'A site path such as /products, or a full URL.',
      validation: (rule) => rule.required().custom(validateUrl),
    }),
  ],
  preview: {
    select: {
      title: 'label',
      subtitle: 'href',
    },
  },
})

export const navLink = defineType({
  name: 'navLink',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'label',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'href',
      type: 'string',
      title: 'URL',
      description:
        'Optional when this item has a submenu. A site path such as /products, or a full URL.',
      validation: (rule) =>
        rule.custom((value, context) => {
          const parent = context.parent as {children?: unknown[]} | undefined
          const hasChildren = Array.isArray(parent?.children) && parent.children.length > 0
          if (!value && !hasChildren) return 'Add a URL, or add submenu links'
          return validateUrl(value)
        }),
    }),
    defineField({
      name: 'children',
      type: 'array',
      title: 'Submenu',
      of: [defineArrayMember({type: 'navChild'})],
    }),
  ],
  preview: {
    select: {
      title: 'label',
      subtitle: 'href',
      children: 'children',
    },
    prepare({
      title,
      subtitle,
      children,
    }: {
      title?: string
      subtitle?: string
      children?: unknown[]
    }) {
      const count = children?.length ?? 0
      return {
        title,
        subtitle:
          count > 0 ? (count === 1 ? '1 submenu link' : `${count} submenu links`) : subtitle,
      }
    },
  },
})

export const navigation = defineType({
  name: 'navigation',
  type: 'document',
  icon: MenuIcon,
  fields: [
    languageField,
    defineField({
      name: 'items',
      type: 'array',
      of: [defineArrayMember({type: 'navLink'})],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {
      items: 'items',
      language: 'language',
    },
    prepare({items, language}: {items?: unknown[]; language?: string}) {
      const count = items?.length ?? 0
      return {
        title: 'Navigation',
        subtitle: `${languageLabel(language)} · ${count === 1 ? '1 link' : `${count} links`}`,
      }
    },
  },
})
