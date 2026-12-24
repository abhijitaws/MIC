import {ImageIcon} from '@sanity/icons/Image'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {palette, responsiveSpace, styleGroups} from './textStyle'

function requireAltWithImage(alt: string | undefined, context: {parent?: unknown}) {
  const parent = context.parent as {asset?: unknown} | undefined
  if (parent?.asset && !alt) return 'Add alternative text for this logo'
  return true
}

export const logoMarquee = defineType({
  name: 'logoMarquee',
  title: 'Logo marquee',
  type: 'object',
  icon: ImageIcon,
  groups: styleGroups,
  fieldsets: [
    {name: 'background', title: 'Background', options: {collapsible: true, collapsed: false}},
    {name: 'spacing', title: 'Spacing', options: {collapsible: true, collapsed: true}},
  ],
  fields: [
    defineField({
      name: 'speed',
      title: 'Speed',
      type: 'number',
      group: 'content',
      description: 'Pixels per second. Lower is slower.',
      initialValue: 30,
      validation: (rule) => rule.min(10).max(120),
    }),
    defineField({
      name: 'logos',
      title: 'Logos',
      type: 'array',
      group: 'content',
      description: 'Logos scroll in a loop. Leave this empty to use the sample strip.',
      of: [
        defineArrayMember({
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
      ],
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
      name: 'backgroundImage',
      title: 'Background image',
      type: 'image',
      group: 'style',
      fieldset: 'background',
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
    responsiveSpace('paddingTop', 'Padding top'),
    responsiveSpace('paddingRight', 'Padding right'),
    responsiveSpace('paddingBottom', 'Padding bottom'),
    responsiveSpace('paddingLeft', 'Padding left'),
    responsiveSpace('marginTop', 'Space above'),
    responsiveSpace('marginBottom', 'Space below'),
  ],
  preview: {
    select: {media: 'logos.0'},
    prepare({media}) {
      return {title: 'Logo marquee', subtitle: 'Logo marquee', media}
    },
  },
})
