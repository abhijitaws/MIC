import {ImageIcon} from '@sanity/icons/Image'
import {defineField, defineType} from 'sanity'
import {languageField, languageLabel} from '../i18n'
import {validateUrl} from './navigation'

export const header = defineType({
  name: 'header',
  type: 'document',
  icon: ImageIcon,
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
      name: 'phone',
      type: 'string',
      description: 'Shown in the header, for example +1 (800) 985-9279.',
    }),
    defineField({
      name: 'callToAction',
      type: 'object',
      title: 'Button',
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
          description: 'A site path such as /request-a-quote, or a full URL.',
          validation: (rule) => rule.required().custom(validateUrl),
        }),
      ],
    }),
  ],
  preview: {
    select: {language: 'language'},
    prepare({language}) {
      return {title: 'Header', subtitle: languageLabel(language)}
    },
  },
})
