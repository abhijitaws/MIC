import {TextIcon} from '@sanity/icons/Text'
import {defineField, defineType} from 'sanity'
import {colorField, styleFieldsets, styleGroups, textStyleFields} from './textStyle'

const levels = [
  {title: 'Heading 1', value: 'h1'},
  {title: 'Heading 2', value: 'h2'},
  {title: 'Heading 3', value: 'h3'},
  {title: 'Heading 4', value: 'h4'},
  {title: 'Heading 5', value: 'h5'},
  {title: 'Heading 6', value: 'h6'},
]

export const heading = defineType({
  name: 'heading',
  title: 'Heading',
  type: 'object',
  icon: TextIcon,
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
    defineField({
      name: 'level',
      title: 'Heading level',
      type: 'string',
      group: 'content',
      initialValue: 'h2',
      options: {list: levels, layout: 'radio'},
      validation: (rule) => rule.required(),
    }),
    colorField('textColor', 'Text color', '#000D1D'),
    ...textStyleFields(),
  ],
  preview: {
    select: {title: 'text', level: 'level'},
    prepare({title, level}) {
      const label = levels.find((item) => item.value === level)?.title || 'Heading'
      return {title: title || 'Heading', subtitle: label}
    },
  },
})
