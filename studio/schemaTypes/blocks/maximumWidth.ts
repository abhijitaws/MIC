import {InlineIcon} from '@sanity/icons/Inline'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {button} from './button'
import {buttons} from './buttons'
import {eyebrow} from './eyebrow'
import {heading} from './heading'
import {imageBlock} from './image'
import {list} from './list'
import {paragraph} from './paragraph'
import {styleGroups} from './textStyle'

const alignments = [
  {title: 'Left', value: 'start'},
  {title: 'Center', value: 'center'},
  {title: 'Right', value: 'end'},
]

export const maximumWidth = defineType({
  name: 'maximumWidth',
  title: 'Max width',
  type: 'object',
  icon: InlineIcon,
  groups: styleGroups,
  fieldsets: [{name: 'visibility', title: 'Visibility', options: {collapsible: true, collapsed: true}}],
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      group: 'content',
      description: 'Shown in the Studio list. It is not displayed on the page.',
    }),
    defineField({
      name: 'maxWidth',
      title: 'Maximum width',
      type: 'number',
      group: 'content',
      description: 'Pixels. Used on desktop. Tablet and mobile stay full width.',
      initialValue: 992,
      validation: (rule) => rule.min(100).max(1920),
    }),
    defineField({
      name: 'horizontalAlign',
      title: 'Justify',
      type: 'string',
      group: 'content',
      initialValue: 'start',
      options: {list: alignments, layout: 'radio', direction: 'horizontal'},
    }),
    defineField({
      name: 'content',
      title: 'Content',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({type: heading.name}),
        defineArrayMember({type: eyebrow.name}),
        defineArrayMember({type: paragraph.name}),
        defineArrayMember({type: button.name}),
        defineArrayMember({type: buttons.name}),
        defineArrayMember({type: list.name}),
        defineArrayMember({type: imageBlock.name}),
      ],
    }),
    defineField({
      name: 'showOnDesktop',
      title: 'Show on desktop',
      type: 'boolean',
      group: 'style',
      fieldset: 'visibility',
      initialValue: true,
    }),
    defineField({
      name: 'showOnTablet',
      title: 'Show on tablet',
      type: 'boolean',
      group: 'style',
      fieldset: 'visibility',
      initialValue: true,
    }),
    defineField({
      name: 'showOnMobile',
      title: 'Show on mobile',
      type: 'boolean',
      group: 'style',
      fieldset: 'visibility',
      initialValue: true,
    }),
  ],
  preview: {
    select: {title: 'name', heading: 'content.0.text', label: 'content.0.label', maxWidth: 'maxWidth'},
    prepare({title, heading, label, maxWidth}) {
      return {
        title: title || heading || label || 'Max width',
        subtitle: maxWidth ? `${maxWidth}px` : 'Max width',
      }
    },
  },
})
