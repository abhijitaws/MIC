import {UsersIcon} from '@sanity/icons/Users'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {palette, responsiveSpace, styleGroups} from './textStyle'

function isManual(parent: {source?: string; leaders?: unknown[]} | undefined) {
  if (parent?.source === 'manual') return true
  if (parent?.source === 'automatic') return false
  return Array.isArray(parent?.leaders) && parent.leaders.length > 0
}

export const leadershipGrid = defineType({
  name: 'leadershipGrid',
  title: 'Leadership grid',
  type: 'object',
  icon: UsersIcon,
  groups: styleGroups,
  fieldsets: [
    {name: 'columns', title: 'Columns per row', options: {collapsible: true, collapsed: false}},
    {name: 'background', title: 'Background', options: {collapsible: true, collapsed: false}},
    {name: 'spacing', title: 'Spacing', options: {collapsible: true, collapsed: true}},
    {name: 'visibility', title: 'Visibility', options: {collapsible: true, collapsed: true}},
  ],
  fields: [
    defineField({
      name: 'source',
      title: 'Leaders',
      type: 'string',
      group: 'content',
      initialValue: 'automatic',
      options: {
        list: [
          {title: 'Automatic', value: 'automatic'},
          {title: 'Manual', value: 'manual'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      description: 'Automatic shows every published leadership profile. Manual lets you choose profiles.',
    }),
    defineField({
      name: 'orderBy',
      title: 'Order',
      type: 'string',
      group: 'content',
      initialValue: 'order',
      hidden: ({parent}) => isManual(parent),
      options: {
        list: [
          {title: 'Grid order', value: 'order'},
          {title: 'Name A to Z', value: 'nameAsc'},
          {title: 'Name Z to A', value: 'nameDesc'},
        ],
        layout: 'radio',
      },
      description: 'Grid order uses the Order number on each leadership profile.',
    }),
    defineField({
      name: 'leaders',
      title: 'Selected leaders',
      type: 'array',
      group: 'content',
      hidden: ({parent}) => !isManual(parent),
      description: 'Choose profiles and drag to set the order.',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{type: 'leader'}, {type: 'leadership'}],
        }),
      ],
      validation: (rule) =>
        rule.custom((leaders, context) => {
          const parent = context.parent as {source?: string; leaders?: unknown[]} | undefined
          if (isManual(parent) && (!leaders || leaders.length === 0)) {
            return 'Add at least one leader'
          }
          return true
        }),
    }),
    defineField({
      name: 'columnsDesktop',
      title: 'Desktop',
      type: 'number',
      group: 'content',
      fieldset: 'columns',
      initialValue: 4,
      options: {list: [1, 2, 3, 4, 5, 6].map((value) => ({title: String(value), value})), layout: 'radio', direction: 'horizontal'},
      validation: (rule) => rule.min(1).max(6),
    }),
    defineField({
      name: 'columnsTablet',
      title: 'Tablet',
      type: 'number',
      group: 'content',
      fieldset: 'columns',
      description: '1024px and below.',
      initialValue: 2,
      options: {list: [1, 2, 3, 4, 5, 6].map((value) => ({title: String(value), value})), layout: 'radio', direction: 'horizontal'},
      validation: (rule) => rule.min(1).max(6),
    }),
    defineField({
      name: 'columnsMobile',
      title: 'Mobile',
      type: 'number',
      group: 'content',
      fieldset: 'columns',
      description: '767px and below.',
      initialValue: 1,
      options: {list: [1, 2, 3, 4, 5, 6].map((value) => ({title: String(value), value})), layout: 'radio', direction: 'horizontal'},
      validation: (rule) => rule.min(1).max(6),
    }),
    defineField({
      name: 'backgroundColor',
      title: 'Background color',
      type: 'string',
      group: 'style',
      fieldset: 'background',
      initialValue: '#F0F3F7',
      options: {list: palette},
    }),
    responsiveSpace('paddingTop', 'Padding top'),
    responsiveSpace('paddingRight', 'Padding right'),
    responsiveSpace('paddingBottom', 'Padding bottom'),
    responsiveSpace('paddingLeft', 'Padding left'),
    responsiveSpace('marginTop', 'Space above'),
    responsiveSpace('marginBottom', 'Space below'),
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
    select: {source: 'source', orderBy: 'orderBy', leader: 'leaders.0.name', count: 'leaders.length'},
    prepare({source, orderBy, leader, count}) {
      if (source === 'manual') {
        return {
          title: leader || 'Leadership grid',
          subtitle: count ? `Manual · ${count}` : 'Manual',
        }
      }
      const orderLabel =
        orderBy === 'nameAsc' ? 'Name A to Z' : orderBy === 'nameDesc' ? 'Name Z to A' : 'Grid order'
      return {title: 'Leadership grid', subtitle: `Automatic · ${orderLabel}`}
    },
  },
})
