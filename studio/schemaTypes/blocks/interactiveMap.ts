import {EarthGlobeIcon} from '@sanity/icons/EarthGlobe'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {validateUrl} from '../navigation'
import {palette, responsiveSpace, styleGroups} from './textStyle'

function mapButton(name: string, title: string) {
  return defineField({
    name,
    title,
    type: 'object',
    group: 'content',
    fields: [
      defineField({
        name: 'label',
        type: 'string',
      }),
      defineField({
        name: 'href',
        title: 'URL',
        type: 'string',
        description: 'A site path such as /products, or a full URL.',
        validation: (rule) => rule.custom(validateUrl),
      }),
    ],
  })
}

export const interactiveMap = defineType({
  name: 'interactiveMap',
  title: 'Interactive map',
  type: 'object',
  icon: EarthGlobeIcon,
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
      initialValue: 'Global Reach',
    }),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      group: 'content',
      initialValue: 'Countries we serve',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'text',
      title: 'Text',
      type: 'text',
      rows: 3,
      group: 'content',
      initialValue:
        'We supply trusted computer hardware solutions to customers across the Americas, the Caribbean, Europe, and beyond.',
    }),
    mapButton('primaryButton', 'Primary button'),
    mapButton('secondaryButton', 'Secondary button'),
    defineField({
      name: 'pins',
      title: 'Pins',
      type: 'array',
      group: 'content',
      description:
        'Each pin sits on the map. Horizontal and vertical positions are percentages: 0 is the left or top edge, 100 is the right or bottom edge.',
      of: [
        defineArrayMember({
          type: 'object',
          icon: EarthGlobeIcon,
          fields: [
            defineField({
              name: 'title',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'places',
              title: 'Places',
              type: 'array',
              description: 'Shown in the info panel when the pin is hovered.',
              of: [defineArrayMember({type: 'string'})],
            }),
            defineField({
              name: 'x',
              title: 'Horizontal position',
              type: 'number',
              description: 'Percentage from the left edge of the map.',
              initialValue: 50,
              validation: (rule) => rule.required().min(0).max(100),
            }),
            defineField({
              name: 'y',
              title: 'Vertical position',
              type: 'number',
              description: 'Percentage from the top edge of the map.',
              initialValue: 50,
              validation: (rule) => rule.required().min(0).max(100),
            }),
          ],
          preview: {
            select: {title: 'title', x: 'x', y: 'y'},
            prepare({title, x, y}) {
              const left = typeof x === 'number' ? `${x}%` : '—'
              const top = typeof y === 'number' ? `${y}%` : '—'
              return {title: title || 'Pin', subtitle: `${left} from left, ${top} from top`}
            },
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
    select: {title: 'heading', pin: 'pins.0.title'},
    prepare({title, pin}) {
      return {title: title || pin || 'Interactive map', subtitle: 'Interactive map'}
    },
  },
})
