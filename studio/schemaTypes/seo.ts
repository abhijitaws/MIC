import {SearchIcon} from '@sanity/icons/Search'
import {defineField, defineType} from 'sanity'

export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  icon: SearchIcon,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      title: 'SEO title',
      description: 'Overrides the page title in search results and browser tabs. Leave empty to use the page title.',
      validation: (rule) => rule.max(60).warning('Keep the SEO title under 60 characters'),
    }),
    defineField({
      name: 'description',
      type: 'text',
      rows: 3,
      title: 'Meta description',
      description: 'Short summary shown in search results. Aim for about 150 to 160 characters.',
      validation: (rule) => rule.max(160).warning('Keep the meta description under 160 characters'),
    }),
    defineField({
      name: 'image',
      type: 'image',
      title: 'Social image',
      description: 'Image for social sharing. 1200×630 works best.',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
          validation: (rule) =>
            rule.custom((alt, context) => {
              const parent = context.parent as {asset?: unknown} | undefined
              if (parent?.asset && !alt) return 'Add alternative text for the social image'
              return true
            }),
        }),
      ],
    }),
    defineField({
      name: 'noIndex',
      type: 'boolean',
      title: 'Hide from search engines',
      description: 'Ask search engines not to index this page.',
      initialValue: false,
    }),
  ],
})
