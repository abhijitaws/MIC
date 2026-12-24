import {BlockElementIcon} from '@sanity/icons/BlockElement'
import {ImageIcon} from '@sanity/icons/Image'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {validateUrl} from '../navigation'

function requireAltWithImage(alt: string | undefined, context: {parent?: unknown}) {
  const parent = context.parent as {asset?: unknown} | undefined
  if (parent?.asset && !alt) return 'Add alternative text for this image'
  return true
}

function buttonFields() {
  return [
    defineField({
      name: 'label',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'href',
      type: 'string',
      title: 'URL',
      description: 'A site path such as /products, or a full URL.',
      validation: (rule) => rule.required().custom(validateUrl),
    }),
  ]
}

export const hero = defineType({
  name: 'hero',
  title: 'Hero',
  type: 'object',
  icon: BlockElementIcon,
  fields: [
    defineField({
      name: 'autoplaySeconds',
      type: 'number',
      title: 'Autoplay seconds',
      description: 'How long each slide stays on screen before the next one.',
      initialValue: 7,
      validation: (rule) => rule.required().min(3).max(20),
    }),
    defineField({
      name: 'slides',
      type: 'array',
      description: 'Three slides at most. Each slide is the background, text, buttons, and featured post.',
      validation: (rule) => rule.required().min(1).max(3),
      of: [
        defineArrayMember({
          type: 'object',
          icon: ImageIcon,
          fields: [
            defineField({
              name: 'image',
              type: 'image',
              title: 'Background',
              options: {hotspot: true},
              fields: [
                defineField({
                  name: 'alt',
                  type: 'string',
                  title: 'Alternative text',
                  validation: (rule) => rule.custom(requireAltWithImage),
                }),
              ],
            }),
            defineField({
              name: 'heading',
              type: 'text',
              rows: 2,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'text',
              type: 'text',
              rows: 3,
            }),
            defineField({
              name: 'primaryButton',
              type: 'object',
              fields: buttonFields(),
            }),
            defineField({
              name: 'secondaryButton',
              type: 'object',
              fields: buttonFields(),
            }),
            defineField({
              name: 'featured',
              type: 'object',
              title: 'Featured post',
              fields: [
                defineField({
                  name: 'image',
                  type: 'image',
                  options: {hotspot: true},
                  fields: [
                    defineField({
                      name: 'alt',
                      type: 'string',
                      title: 'Alternative text',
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
                      type: 'string',
                      title: 'Alternative text',
                      validation: (rule) => rule.custom(requireAltWithImage),
                    }),
                  ],
                }),
                defineField({
                  name: 'title',
                  type: 'string',
                }),
                defineField({
                  name: 'href',
                  type: 'string',
                  title: 'URL',
                  validation: (rule) => rule.custom(validateUrl),
                }),
              ],
            }),
            defineField({
              name: 'navTitle',
              type: 'string',
              title: 'Navigation title',
              description: 'The label in the box along the bottom of the hero.',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'navText',
              type: 'string',
              title: 'Navigation text',
            }),
          ],
          preview: {
            select: {title: 'navTitle', subtitle: 'heading', media: 'image'},
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'slides.0.heading', media: 'slides.0.image'},
    prepare({title, media}) {
      return {
        title: title || 'Hero',
        subtitle: 'Hero',
        media: media || BlockElementIcon,
      }
    },
  },
})
