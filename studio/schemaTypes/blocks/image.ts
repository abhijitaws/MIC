import {ImageIcon} from '@sanity/icons/Image'
import {defineField, defineType} from 'sanity'
import {validateUrl} from '../navigation'
import {responsiveSpace, styleGroups} from './textStyle'

const aligns = [
  {title: 'Left', value: 'left'},
  {title: 'Center', value: 'center'},
  {title: 'Right', value: 'right'},
]

function requireAltWithImage(alt: string | undefined, context: {parent?: unknown}) {
  const parent = context.parent as {asset?: unknown} | undefined
  if (parent?.asset && !alt) return 'Add alternative text for this image'
  return true
}

function imageFields() {
  return [
    defineField({
      name: 'alt',
      title: 'Alternative text',
      type: 'string',
      validation: (rule) => rule.custom(requireAltWithImage),
    }),
    defineField({
      name: 'caption',
      title: 'Caption',
      type: 'string',
    }),
  ]
}

function radiusValue(name: string, title: string) {
  return defineField({
    name,
    title,
    type: 'number',
    description: 'Pixels.',
    validation: (rule) => rule.min(0).max(400),
  })
}

function radiusViewport(name: 'desktop' | 'tablet' | 'mobile', title: string, collapsed: boolean) {
  return defineField({
    name,
    title,
    type: 'object',
    options: {collapsible: true, collapsed, columns: 2},
    fields: [
      radiusValue('all', 'All corners'),
      radiusValue('topLeft', 'Top left'),
      radiusValue('topRight', 'Top right'),
      radiusValue('bottomRight', 'Bottom right'),
      radiusValue('bottomLeft', 'Bottom left'),
    ],
  })
}

function imageMaxWidth() {
  return defineField({
    name: 'maxWidth',
    title: 'Max width',
    type: 'object',
    group: 'style',
    fieldset: 'spacing',
    options: {collapsible: true, collapsed: true, columns: 3},
    fields: [
      defineField({
        name: 'desktop',
        title: 'Desktop',
        type: 'number',
        validation: (rule) => rule.min(0).max(1920),
      }),
      defineField({
        name: 'tablet',
        title: 'Tablet',
        type: 'number',
        validation: (rule) => rule.min(0).max(1920),
      }),
      defineField({
        name: 'mobile',
        title: 'Mobile',
        type: 'number',
        validation: (rule) => rule.min(0).max(1920),
      }),
    ],
  })
}

export const imageBlock = defineType({
  name: 'imageBlock',
  title: 'Image',
  type: 'object',
  icon: ImageIcon,
  groups: styleGroups,
  fieldsets: [
    {name: 'spacing', title: 'Spacing', options: {collapsible: true, collapsed: true}},
    {name: 'radius', title: 'Border radius', options: {collapsible: true, collapsed: true}},
    {name: 'visibility', title: 'Visibility', options: {collapsible: true, collapsed: true}},
  ],
  fields: [
    defineField({
      name: 'image',
      title: 'Desktop image',
      type: 'image',
      group: 'content',
      options: {hotspot: true},
      fields: imageFields(),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'mobileImage',
      title: 'Mobile image',
      type: 'image',
      group: 'content',
      description: 'Optional alternate image for screens 767px and below.',
      options: {hotspot: true},
      fields: imageFields(),
      hidden: ({parent}) => !parent?.image?.asset,
    }),
    defineField({
      name: 'showCaption',
      title: 'Show caption',
      type: 'boolean',
      group: 'content',
      initialValue: true,
      description: 'Display the caption from the image.',
    }),
    defineField({
      name: 'isFullWidth',
      title: 'Display at full content width',
      type: 'boolean',
      group: 'content',
      initialValue: true,
    }),
    defineField({
      name: 'align',
      title: 'Alignment',
      type: 'string',
      group: 'content',
      initialValue: 'left',
      hidden: ({parent}) => parent?.isFullWidth !== false,
      options: {list: aligns, layout: 'radio', direction: 'horizontal'},
    }),
    defineField({
      name: 'href',
      title: 'Link',
      type: 'string',
      group: 'content',
      description: 'Makes the image a link. A site path such as /products, or a full URL.',
      validation: (rule) => rule.custom(validateUrl),
    }),
    defineField({
      name: 'openInNewTab',
      title: 'Open in a new tab',
      type: 'boolean',
      group: 'content',
      initialValue: false,
      hidden: ({parent}) => !parent?.href,
    }),
    imageMaxWidth(),
    responsiveSpace('marginTop', 'Space above'),
    responsiveSpace('marginBottom', 'Space below'),
    defineField({
      name: 'borderRadius',
      title: 'Border radius',
      type: 'object',
      group: 'style',
      fieldset: 'radius',
      options: {collapsible: true, collapsed: true},
      fields: [
        radiusViewport('desktop', 'Desktop', false),
        radiusViewport('tablet', 'Tablet, 1024px and below', true),
        radiusViewport('mobile', 'Mobile, 767px and below', true),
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
    select: {alt: 'image.alt', caption: 'image.caption', media: 'image'},
    prepare({alt, caption, media}) {
      return {title: alt || caption || 'Image', subtitle: 'Image', media: media || ImageIcon}
    },
  },
})
