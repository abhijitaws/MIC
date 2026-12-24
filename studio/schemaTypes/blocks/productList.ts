import {ThLargeIcon} from '@sanity/icons/ThLarge'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {palette, responsiveSpace, styleGroups} from './textStyle'

export const productList = defineType({
  name: 'productList',
  title: 'Product list',
  type: 'object',
  icon: ThLargeIcon,
  groups: styleGroups,
  fieldsets: [
    {name: 'background', title: 'Background', options: {collapsible: true, collapsed: false}},
    {name: 'spacing', title: 'Spacing', options: {collapsible: true, collapsed: true}},
    {name: 'visibility', title: 'Visibility', options: {collapsible: true, collapsed: true}},
  ],
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Eyebrow',
      type: 'string',
      group: 'content',
      initialValue: 'Products',
    }),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      group: 'content',
      initialValue: 'Section headline goes here',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'items',
      title: 'Items',
      type: 'array',
      group: 'content',
      description: 'Product categories shown in three columns. Leave this empty to use the sample list.',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {title: 'title'},
          },
        }),
      ],
    }),
    defineField({
      name: 'backgroundColor',
      title: 'Background color',
      type: 'string',
      group: 'style',
      fieldset: 'background',
      initialValue: '#ffffff',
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
    select: {title: 'heading', item: 'items.0.title'},
    prepare({title, item}) {
      return {title: title || item || 'Product list', subtitle: 'Product list'}
    },
  },
})
