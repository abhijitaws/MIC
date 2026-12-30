import {CogIcon} from '@sanity/icons/Cog'
import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {TagIcon} from '@sanity/icons/Tag'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {languageField, languageLabel, uniqueSlugPerLanguage} from '../i18n'
import {pageBuilderMembers} from './page'

function requireAltWithImage(alt: string | undefined, context: {parent?: unknown}) {
  const parent = context.parent as {asset?: unknown} | undefined
  if (parent?.asset && !alt) return 'Add alternative text for this image'
  return true
}

function validSlug(slug: {current?: string} | undefined) {
  const current = slug?.current
  if (!current) return 'Add a slug'
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(current) || 'Use lowercase letters, numbers, and hyphens'
}

const altField = defineField({
  name: 'alt',
  title: 'Alternative text',
  type: 'string',
  validation: (rule) => rule.custom(requireAltWithImage),
})

export const category = defineType({
  name: 'category',
  title: 'Category',
  type: 'document',
  icon: TagIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Title (English)',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'translations',
      title: 'Title translations',
      type: 'internationalizedArrayString',
      description: 'Languages left empty use the English title.',
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      description: 'Used in the filter URL, for example ?category=press-releases.',
      options: {source: 'title', maxLength: 96},
      validation: (rule) => rule.required().custom(validSlug),
    }),
  ],
})

export const post = defineType({
  name: 'post',
  title: 'Post',
  type: 'document',
  icon: DocumentTextIcon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    languageField,
    defineField({
      name: 'title',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'content',
      description: 'The post URL. Company Update becomes /news/company-update.',
      options: {source: 'title', maxLength: 96, isUnique: uniqueSlugPerLanguage(['post'])},
      validation: (rule) => rule.required().custom(validSlug),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Date',
      type: 'date',
      group: 'content',
      initialValue: () => new Date().toISOString().slice(0, 10),
      options: {dateFormat: 'MM/DD/YYYY'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      type: 'reference',
      to: [{type: 'category'}],
      group: 'content',
    }),
    defineField({
      name: 'image',
      title: 'Featured image',
      type: 'image',
      group: 'content',
      description: 'Shown in the post grid and at the top of the post. A 16:9 image works best.',
      options: {hotspot: true},
      fields: [altField],
    }),
    defineField({
      name: 'excerpt',
      type: 'text',
      rows: 3,
      group: 'content',
      description: 'Short summary for the featured post. Leave empty to use the start of the body.',
      validation: (rule) => rule.max(240).warning('Keep the excerpt under 240 characters'),
    }),
    defineField({
      name: 'body',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            {title: 'Normal', value: 'normal'},
            {title: 'Heading 2', value: 'h2'},
            {title: 'Heading 3', value: 'h3'},
            {title: 'Heading 4', value: 'h4'},
            {title: 'Quote', value: 'blockquote'},
          ],
          lists: [
            {title: 'Bullet', value: 'bullet'},
            {title: 'Numbered', value: 'number'},
          ],
          marks: {
            decorators: [
              {title: 'Strong', value: 'strong'},
              {title: 'Emphasis', value: 'em'},
            ],
            annotations: [
              defineArrayMember({
                name: 'link',
                title: 'Link',
                type: 'object',
                fields: [
                  defineField({
                    name: 'href',
                    title: 'URL',
                    type: 'url',
                    validation: (rule) =>
                      rule
                        .required()
                        .uri({allowRelative: true, scheme: ['http', 'https', 'mailto', 'tel']}),
                  }),
                  defineField({
                    name: 'openInNewTab',
                    title: 'Open in new tab',
                    type: 'boolean',
                    initialValue: true,
                  }),
                ],
              }),
            ],
          },
        }),
        defineArrayMember({
          type: 'image',
          options: {hotspot: true},
          fields: [altField, defineField({name: 'caption', type: 'string'})],
        }),
      ],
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
    {title: 'Newest first', name: 'dateDesc', by: [{field: 'publishedAt', direction: 'desc'}]},
    {title: 'Oldest first', name: 'dateAsc', by: [{field: 'publishedAt', direction: 'asc'}]},
    {title: 'Title A to Z', name: 'titleAsc', by: [{field: 'title', direction: 'asc'}]},
  ],
  preview: {
    select: {
      title: 'title',
      date: 'publishedAt',
      category: 'category.title',
      media: 'image',
      language: 'language',
    },
    prepare({title, date, category, media, language}) {
      return {
        title: title || 'Post',
        subtitle: [languageLabel(language), date, category].filter(Boolean).join(' · '),
        media,
      }
    },
  },
})

export const postSettings = defineType({
  name: 'postSettings',
  title: 'Post settings',
  type: 'document',
  icon: CogIcon,
  fields: [
    languageField,
    defineField({
      name: 'backLabel',
      title: 'Back link label',
      type: 'string',
      initialValue: 'Back to All News',
    }),
    defineField({
      name: 'listingPage',
      title: 'Listing page',
      type: 'reference',
      to: [{type: 'page'}],
      description:
        'Where the back link goes. Leave empty to use the first page that has a Post grid.',
    }),
    defineField({
      name: 'showShare',
      title: 'Show share buttons',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'pageBuilder',
      title: 'Blocks below every post',
      type: 'array',
      description:
        'Shown between the article and the footer on every post, for example a contact section.',
      of: pageBuilderMembers,
    }),
  ],
  preview: {
    select: {language: 'language'},
    prepare: ({language}) => ({title: 'Post settings', subtitle: languageLabel(language)}),
  },
})
