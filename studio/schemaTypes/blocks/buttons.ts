import {InlineIcon} from '@sanity/icons/Inline'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {button} from './button'
import {responsiveSpace, styleGroups} from './textStyle'

const alignments = [
  {title: 'Left', value: 'start'},
  {title: 'Center', value: 'center'},
  {title: 'Right', value: 'end'},
]

export const buttons = defineType({
  name: 'buttons',
  title: 'Buttons',
  type: 'object',
  icon: InlineIcon,
  groups: styleGroups,
  fieldsets: [{name: 'spacing', title: 'Spacing', options: {collapsible: true, collapsed: true}}],
  fields: [
    defineField({
      name: 'items',
      title: 'Buttons',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: button.name})],
      validation: (rule) => rule.min(1),
    }),
    defineField({
      name: 'layout',
      title: 'Layout',
      type: 'string',
      group: 'content',
      initialValue: 'row',
      options: {
        list: [
          {title: 'Row', value: 'row'},
          {title: 'Stack', value: 'stack'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    defineField({
      name: 'horizontalAlign',
      title: 'Align buttons',
      type: 'string',
      group: 'content',
      initialValue: 'start',
      options: {list: alignments, layout: 'radio', direction: 'horizontal'},
    }),
    defineField({
      name: 'tabletAlign',
      title: 'Tablet align',
      type: 'string',
      group: 'content',
      description: '1024px and below. Leave empty to keep the desktop alignment.',
      options: {list: alignments, layout: 'radio', direction: 'horizontal'},
    }),
    defineField({
      name: 'mobileAlign',
      title: 'Mobile align',
      type: 'string',
      group: 'content',
      description: '767px and below. Leave empty to keep the tablet alignment.',
      options: {list: alignments, layout: 'radio', direction: 'horizontal'},
    }),
    responsiveSpace('marginTop', 'Space above'),
    responsiveSpace('marginBottom', 'Space below'),
  ],
  preview: {
    select: {title: 'items.0.label', items: 'items', layout: 'layout'},
    prepare({title, items, layout}) {
      const total = Array.isArray(items) ? items.length : 0
      return {
        title: title || 'Buttons',
        subtitle: `${total === 1 ? '1 button' : `${total} buttons`} · ${layout === 'stack' ? 'Stack' : 'Row'}`,
      }
    },
  },
})
