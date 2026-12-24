import {BlockquoteIcon} from '@sanity/icons/Blockquote'
import {defineField, defineType} from 'sanity'
import {colorField, styleFieldsets, styleGroups, textStyleFields} from './textStyle'

export const paragraph = defineType({
  name: 'paragraph',
  title: 'Paragraph',
  type: 'object',
  icon: BlockquoteIcon,
  groups: styleGroups,
  fieldsets: styleFieldsets,
  fields: [
    defineField({
      name: 'text',
      title: 'Text',
      type: 'text',
      group: 'content',
      rows: 4,
      validation: (rule) => rule.required(),
    }),
    colorField('textColor', 'Text color', '#000D1D'),
    ...textStyleFields(),
  ],
  preview: {
    select: {title: 'text'},
    prepare({title}) {
      return {title: title || 'Paragraph', subtitle: 'Paragraph'}
    },
  },
})
