import {LinkIcon} from '@sanity/icons/Link'
import {InsertBelowIcon} from '@sanity/icons/InsertBelow'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {languageField, languageLabel} from '../i18n'
import {validateUrl} from './navigation'

const linkFields = [
  defineField({
    name: 'label',
    type: 'string',
    validation: (rule) => rule.required(),
  }),
  defineField({
    name: 'href',
    type: 'string',
    title: 'URL',
    description: 'A site path such as /about, or a full URL.',
    validation: (rule) => rule.required().custom(validateUrl),
  }),
  defineField({
    name: 'highlight',
    type: 'boolean',
    description: 'Show this link in teal.',
    initialValue: false,
  }),
]

export const footer = defineType({
  name: 'footer',
  type: 'document',
  icon: InsertBelowIcon,
  fields: [
    languageField,
    defineField({
      name: 'logo',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
          validation: (rule) =>
            rule.custom((alt, context) => {
              const parent = context.parent as {asset?: unknown} | undefined
              if (parent?.asset && !alt) return 'Add alternative text for the logo'
              return true
            }),
        }),
      ],
    }),
    defineField({
      name: 'newsletter',
      type: 'object',
      fields: [
        defineField({
          name: 'heading',
          type: 'text',
          rows: 2,
          description: 'Use a new line for the second line of the heading.',
        }),
        defineField({
          name: 'prompt',
          type: 'string',
        }),
        defineField({
          name: 'placeholder',
          type: 'string',
        }),
      ],
    }),
    defineField({
      name: 'columns',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'links',
              type: 'array',
              of: [
                defineArrayMember({
                  type: 'object',
                  icon: LinkIcon,
                  fields: linkFields,
                  preview: {
                    select: {title: 'label', subtitle: 'href'},
                  },
                }),
              ],
            }),
          ],
          preview: {
            select: {title: 'title', links: 'links'},
            prepare({title, links}: {title?: string; links?: unknown[]}) {
              const count = links?.length ?? 0
              return {
                title,
                subtitle: count === 1 ? '1 link' : `${count} links`,
              }
            },
          },
        }),
      ],
    }),
    defineField({
      name: 'contact',
      type: 'object',
      fields: [
        defineField({
          name: 'email',
          type: 'string',
          validation: (rule) => rule.email(),
        }),
        defineField({
          name: 'phone',
          type: 'string',
        }),
        defineField({
          name: 'address',
          type: 'text',
          rows: 2,
          description: 'One line per row of the address.',
        }),
      ],
    }),
    defineField({
      name: 'meeting',
      type: 'object',
      title: 'Meeting button',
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
          validation: (rule) => rule.required().custom(validateUrl),
        }),
      ],
    }),
    defineField({
      name: 'social',
      type: 'object',
      title: 'Social links',
      fields: [
        defineField({name: 'linkedin', type: 'url', title: 'LinkedIn'}),
        defineField({name: 'x', type: 'url', title: 'X'}),
        defineField({name: 'facebook', type: 'url', title: 'Facebook'}),
        defineField({name: 'instagram', type: 'url', title: 'Instagram'}),
      ],
    }),
    defineField({
      name: 'copyright',
      type: 'string',
    }),
    defineField({
      name: 'legal',
      type: 'array',
      title: 'Legal links',
      of: [
        defineArrayMember({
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
              validation: (rule) => rule.required().custom(validateUrl),
            }),
          ],
          preview: {
            select: {title: 'label', subtitle: 'href'},
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {language: 'language'},
    prepare({language}) {
      return {title: 'Footer', subtitle: languageLabel(language)}
    },
  },
})
