import {UlistIcon} from '@sanity/icons/Ulist'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {colorField, styleFieldsets, styleGroups, textStyleFields} from './textStyle'

export const list = defineType({
  name: 'list',
  title: 'List',
  type: 'object',
  icon: UlistIcon,
  groups: styleGroups,
  fieldsets: styleFieldsets,
  fields: [
    defineField({
      name: 'kind',
      title: 'List type',
      type: 'string',
      group: 'content',
      initialValue: 'bullet',
      options: {
        list: [
          {title: 'Bulleted', value: 'bullet'},
          {title: 'Numbered', value: 'number'},
          {title: 'Checkmarks', value: 'check'},
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'items',
      title: 'Items',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'text',
              title: 'Text',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {title: 'text'},
          },
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
    colorField('textColor', 'Text color', '#000D1D'),
    ...textStyleFields(),
  ],
  preview: {
    select: {title: 'items.0.text', kind: 'kind'},
    prepare({title, kind}) {
      const labels: Record<string, string> = {
        bullet: 'Bulleted list',
        number: 'Numbered list',
        check: 'Checkmark list',
      }
      return {title: title || 'List', subtitle: labels[kind] || 'List'}
    },
  },
})
