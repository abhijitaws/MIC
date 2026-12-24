import {LaunchIcon} from '@sanity/icons/Launch'
import {defineField, defineType} from 'sanity'
import {validateUrl} from '../navigation'

export const button = defineType({
  name: 'button',
  title: 'Button',
  type: 'object',
  icon: LaunchIcon,
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'href',
      title: 'URL',
      type: 'string',
      description: 'A site path such as /products, a full URL, mailto:sales@example.com, or tel:+18009859279.',
      validation: (rule) => rule.required().custom(validateUrl),
    }),
    defineField({
      name: 'openInNewTab',
      title: 'Open in a new tab',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'variant',
      title: 'Style',
      type: 'string',
      initialValue: 'colorFill',
      options: {
        list: [
          {title: 'Color Fill', value: 'colorFill'},
          {title: 'Alt. Color Fill', value: 'altColorFill'},
          {title: 'Outline', value: 'outline'},
          {title: 'Alt. Outline', value: 'altOutline'},
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'minWidth',
      title: 'Min width',
      type: 'number',
      description: 'Pixels. Leave empty to use 160.',
      validation: (rule) => rule.min(0).max(800),
    }),
  ],
  preview: {
    select: {title: 'label', subtitle: 'href', variant: 'variant'},
    prepare({title, subtitle, variant}) {
      const styles: Record<string, string> = {
        colorFill: 'Color Fill',
        altColorFill: 'Alt. Color Fill',
        outline: 'Outline',
        altOutline: 'Alt. Outline',
        fill: 'Color Fill',
      }
      return {
        title: title || 'Button',
        subtitle: [styles[variant] || 'Color Fill', subtitle].filter(Boolean).join(' · '),
      }
    },
  },
})
