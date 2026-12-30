import {UserIcon} from '@sanity/icons/User'
import {defineField, defineType} from 'sanity'
import {languageField, languageLabel, uniqueSlugPerLanguage} from '../i18n'

function requireAltWithImage(alt: string | undefined, context: {parent?: unknown}) {
  const parent = context.parent as {asset?: unknown} | undefined
  if (parent?.asset && !alt) return 'Add alternative text for this photo'
  return true
}

export const leadership = defineType({
  name: 'leadership',
  title: 'Leader',
  type: 'document',
  icon: UserIcon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    languageField,
    defineField({
      name: 'name',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'role',
      title: 'Role',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'content',
      description: 'The profile URL. Steve Gabriel becomes /leadership/steve-gabriel.',
      options: {
        source: 'name',
        maxLength: 96,
        isUnique: uniqueSlugPerLanguage(['leader', 'leadership']),
      },
      validation: (rule) =>
        rule.required().custom((slug) => {
          const current = slug?.current
          if (!current) return 'Add a slug so this profile has a URL'
          if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(current)) {
            return 'Use lowercase letters, numbers, and hyphens'
          }
          return true
        }),
    }),
    defineField({
      name: 'photo',
      type: 'image',
      group: 'content',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'string',
          validation: (rule) => rule.custom(requireAltWithImage),
        }),
      ],
    }),
    defineField({
      name: 'bio',
      title: 'Biography',
      type: 'text',
      rows: 12,
      group: 'content',
      description: 'Separate paragraphs with a blank line.',
    }),
    defineField({
      name: 'order',
      title: 'Order',
      type: 'number',
      group: 'content',
      description: 'Lower numbers appear first in the leadership grid.',
      validation: (rule) => rule.min(0).max(999),
    }),
    defineField({
      name: 'seo',
      type: 'seo',
      title: 'SEO',
      group: 'seo',
      options: {collapsible: false},
    }),
  ],
  orderings: [
    {
      title: 'Grid order',
      name: 'orderAsc',
      by: [
        {field: 'order', direction: 'asc'},
        {field: 'name', direction: 'asc'},
      ],
    },
  ],
  preview: {
    select: {title: 'name', subtitle: 'role', media: 'photo', language: 'language'},
    prepare({title, subtitle, media, language}) {
      return {
        title: title || 'Leadership',
        subtitle: [languageLabel(language), subtitle].filter(Boolean).join(' · '),
        media,
      }
    },
  },
})
