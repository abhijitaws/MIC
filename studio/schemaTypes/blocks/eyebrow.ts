import {TagIcon} from '@sanity/icons/Tag'
import {defineField, defineType} from 'sanity'
import {colorField, styleFieldsets, styleGroups, textStyleFields} from './textStyle'

export const eyebrow = defineType({
  name: 'eyebrow',
  title: 'Eyebrow',
  type: 'object',
  icon: TagIcon,
  groups: styleGroups,
  fieldsets: styleFieldsets,
  fields: [
    defineField({
      name: 'text',
      title: 'Text',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    colorField('textColor', 'Text color', '#000D1D'),
    ...textStyleFields(),
  ],
  preview: {
    select: {title: 'text'},
    prepare({title}) {
      return {title: title || 'Eyebrow', subtitle: 'Eyebrow'}
    },
  },
})
