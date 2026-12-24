import {ImagesIcon} from '@sanity/icons/Images'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {validateUrl} from '../navigation'
import {palette, responsiveSpace, styleGroups} from './textStyle'

function requireAltWithImage(alt: string | undefined, context: {parent?: unknown}) {
  const parent = context.parent as {asset?: unknown} | undefined
  if (parent?.asset && !alt) return 'Add alternative text for this image'
  return true
}

export const featuredProduct = defineType({
  name: 'featuredProduct',
  title: 'Featured product',
  type: 'object',
  icon: ImagesIcon,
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
      initialValue: 'Featured Products',
    }),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      group: 'content',
      initialValue: 'Featured products',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'products',
      title: 'Products',
      type: 'array',
      group: 'content',
      description: 'Each product is a slide. Leave this empty to use the sample cards.',
      of: [
        defineArrayMember({
          type: 'object',
          icon: ImagesIcon,
          fields: [
            defineField({
              name: 'image',
              type: 'image',
              options: {hotspot: true},
              fields: [
                defineField({
                  name: 'alt',
                  title: 'Alternative text',
                  type: 'string',
                  validation: (rule) => rule.custom(requireAltWithImage),
                }),
              ],
            }),
            defineField({
              name: 'logo',
              type: 'image',
              fields: [
                defineField({
                  name: 'alt',
                  title: 'Alternative text',
                  type: 'string',
                  validation: (rule) => rule.custom(requireAltWithImage),
                }),
              ],
            }),
            defineField({
              name: 'title',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'text',
              title: 'Description',
              type: 'text',
              rows: 3,
            }),
            defineField({
              name: 'buttonLabel',
              title: 'Button label',
              type: 'string',
              initialValue: 'Learn More',
            }),
            defineField({
              name: 'href',
              title: 'URL',
              type: 'string',
              description: 'A site path such as /products, or a full URL.',
              validation: (rule) => rule.custom(validateUrl),
            }),
          ],
          preview: {
            select: {title: 'title', media: 'image'},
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
    select: {title: 'heading', media: 'products.0.image'},
    prepare({title, media}) {
      return {title: title || 'Featured product', subtitle: 'Featured product', media}
    },
  },
})
