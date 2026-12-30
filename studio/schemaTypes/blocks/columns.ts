import {SquareIcon} from '@sanity/icons/Square'
import {ThLargeIcon} from '@sanity/icons/ThLarge'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {validateUrl} from '../navigation'
import {button} from './button'
import {buttons} from './buttons'
import {contactForm} from './contactForm'
import {eyebrow} from './eyebrow'
import {heading} from './heading'
import {imageBlock} from './image'
import {list} from './list'
import {leadershipGrid} from './leadershipGrid'
import {postGrid} from './postGrid'
import {logoMarquee} from './logoMarquee'
import {paragraph} from './paragraph'
import {palette, responsiveSpace, styleGroups} from './textStyle'

const counts = [1, 2, 3, 4, 5, 6].map((value) => ({title: String(value), value}))

const vertical = [
  {title: 'Stretch', value: 'stretch'},
  {title: 'Top', value: 'start'},
  {title: 'Center', value: 'center'},
  {title: 'Bottom', value: 'end'},
]

const horizontal = [
  {title: 'Left', value: 'start'},
  {title: 'Center', value: 'center'},
  {title: 'Right', value: 'end'},
  {title: 'Space between', value: 'between'},
]

const fieldsets = [
  {name: 'background', title: 'Background', options: {collapsible: true, collapsed: false}},
  {name: 'spacing', title: 'Spacing', options: {collapsible: true, collapsed: true}},
  {name: 'visibility', title: 'Visibility', options: {collapsible: true, collapsed: true}},
]

function visibilityFields() {
  return [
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
  ]
}

function spacingFields() {
  return [
    responsiveSpace('paddingTop', 'Padding top'),
    responsiveSpace('paddingRight', 'Padding right'),
    responsiveSpace('paddingBottom', 'Padding bottom'),
    responsiveSpace('paddingLeft', 'Padding left'),
    responsiveSpace('marginTop', 'Space above'),
    responsiveSpace('marginBottom', 'Space below'),
    responsiveSpace('minHeight', 'Minimum height'),
  ]
}

export const column = defineType({
  name: 'column',
  title: 'Column',
  type: 'object',
  icon: SquareIcon,
  groups: styleGroups,
  fieldsets,
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      group: 'content',
      description: 'Shown in the Studio list. It is not displayed on the page.',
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
        defineArrayMember({type: logoMarquee.name}),
        defineArrayMember({type: leadershipGrid.name}),
        defineArrayMember({type: postGrid.name}),
        defineArrayMember({type: contactForm.name}),
        defineArrayMember({type: 'columns'}),
        defineArrayMember({type: 'maximumWidth'}),
      ],
    }),
    defineField({
      name: 'spanColumns',
      title: 'Span columns',
      type: 'number',
      group: 'content',
      description: 'How many grid columns this one covers.',
      initialValue: 1,
      options: {list: counts},
      validation: (rule) => rule.min(1).max(6),
    }),
    defineField({
      name: 'spanRows',
      title: 'Span rows',
      type: 'number',
      group: 'content',
      description: 'How many grid rows this one covers.',
      initialValue: 1,
      options: {list: counts},
      validation: (rule) => rule.min(1).max(6),
    }),
    defineField({
      name: 'width',
      title: 'Width',
      type: 'string',
      group: 'content',
      description: 'Flex layout only, on desktop. Use 50% or 320px. Leave empty to share the row.',
      validation: (rule) =>
        rule.custom((value) => {
          if (!value) return true
          if (/^\d+(\.\d+)?%$/.test(value)) return Number(value.slice(0, -1)) <= 100 || 'Use a percentage up to 100'
          if (/^\d+(\.\d+)?px$/.test(value)) return true
          return 'Use a value like 50% or 320px'
        }),
    }),
    defineField({
      name: 'contentLayout',
      title: 'Content layout',
      type: 'string',
      group: 'content',
      initialValue: 'stack',
      options: {
        list: [
          {title: 'Stack', value: 'stack'},
          {title: 'Flex', value: 'flex'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    defineField({
      name: 'verticalAlign',
      title: 'Align',
      type: 'string',
      group: 'content',
      initialValue: 'start',
      hidden: ({parent}) => parent?.contentLayout !== 'flex',
      options: {list: vertical, layout: 'radio', direction: 'horizontal'},
    }),
    defineField({
      name: 'horizontalAlign',
      title: 'Justify',
      type: 'string',
      group: 'content',
      initialValue: 'start',
      hidden: ({parent}) => parent?.contentLayout !== 'flex',
      options: {list: horizontal, layout: 'radio', direction: 'horizontal'},
    }),
    defineField({
      name: 'stackOrder',
      title: 'Order',
      type: 'number',
      group: 'content',
      description: 'Changes this column’s place on tablet and mobile. 0 keeps the original order.',
      initialValue: 0,
      validation: (rule) => rule.min(-10).max(10),
    }),
    defineField({
      name: 'href',
      title: 'Link',
      type: 'string',
      group: 'content',
      description: 'Makes the whole column a link.',
      validation: (rule) => rule.custom(validateUrl),
    }),
    defineField({
      name: 'openInNewTab',
      title: 'Open in a new tab',
      type: 'boolean',
      group: 'content',
      initialValue: false,
    }),
    defineField({
      name: 'backgroundColor',
      title: 'Background color',
      type: 'string',
      group: 'style',
      fieldset: 'background',
      options: {list: palette},
    }),
    defineField({
      name: 'borderColor',
      title: 'Border color',
      type: 'string',
      group: 'style',
      fieldset: 'background',
      options: {list: palette},
    }),
    defineField({
      name: 'borderWidth',
      title: 'Border width',
      type: 'number',
      group: 'style',
      fieldset: 'background',
      description: 'Pixels. Choose a border color to show it.',
      validation: (rule) => rule.min(0).max(10),
    }),
    defineField({
      name: 'radius',
      title: 'Border radius',
      type: 'number',
      group: 'style',
      fieldset: 'background',
      description: 'Pixels.',
      validation: (rule) => rule.min(0).max(100),
    }),
    ...spacingFields(),
    ...visibilityFields(),
  ],
  preview: {
    select: {title: 'name', heading: 'content.0.text', label: 'content.0.label'},
    prepare({title, heading, label}) {
      return {title: title || heading || label || 'Column', subtitle: 'Column'}
    },
  },
})

export const columns = defineType({
  name: 'columns',
  title: 'Columns',
  type: 'object',
  icon: ThLargeIcon,
  groups: styleGroups,
  fieldsets,
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      group: 'content',
      description: 'Shown in the Studio list. It is not displayed on the page.',
    }),
    defineField({
      name: 'layout',
      title: 'Layout',
      type: 'string',
      group: 'content',
      initialValue: 'grid',
      options: {
        list: [
          {title: 'Grid', value: 'grid'},
          {title: 'Flex', value: 'flex'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    defineField({
      name: 'count',
      title: 'Number of columns',
      type: 'number',
      group: 'content',
      initialValue: 2,
      hidden: ({parent}) => parent?.layout === 'flex',
      options: {list: counts, layout: 'radio', direction: 'horizontal'},
      validation: (rule) => rule.min(1).max(6),
    }),
    defineField({
      name: 'columnGap',
      title: 'Column gap',
      type: 'number',
      group: 'content',
      description: 'Pixels.',
      initialValue: 20,
      hidden: ({parent}) => parent?.layout === 'flex',
      validation: (rule) => rule.min(0).max(200),
    }),
    defineField({
      name: 'rowGap',
      title: 'Row gap',
      type: 'number',
      group: 'content',
      description: 'Pixels.',
      initialValue: 20,
      hidden: ({parent}) => parent?.layout === 'flex',
      validation: (rule) => rule.min(0).max(200),
    }),
    defineField({
      name: 'verticalAlign',
      title: 'Align',
      type: 'string',
      group: 'content',
      initialValue: 'stretch',
      hidden: ({parent}) => parent?.layout !== 'flex',
      options: {list: vertical, layout: 'radio', direction: 'horizontal'},
    }),
    defineField({
      name: 'horizontalAlign',
      title: 'Justify',
      type: 'string',
      group: 'content',
      initialValue: 'start',
      hidden: ({parent}) => parent?.layout !== 'flex',
      options: {list: horizontal, layout: 'radio', direction: 'horizontal'},
    }),
    defineField({
      name: 'columns',
      title: 'Columns',
      type: 'array',
      group: 'content',
      description: 'Add a Column for each column.',
      of: [defineArrayMember({type: column.name})],
    }),
    defineField({
      name: 'backgroundColor',
      title: 'Background color',
      type: 'string',
      group: 'style',
      fieldset: 'background',
      options: {list: palette},
    }),
    ...spacingFields(),
    ...visibilityFields(),
  ],
  preview: {
    select: {title: 'name', count: 'count', layout: 'layout'},
    prepare({title, count, layout}) {
      const subtitle = layout === 'flex' ? 'Flex' : `${count || 2} columns`
      return {title: title || 'Columns', subtitle}
    },
  },
})
