import {BlockElementIcon} from '@sanity/icons/BlockElement'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {button} from './button'
import {buttons} from './buttons'
import {contactForm} from './contactForm'
import {columns} from './columns'
import {eyebrow} from './eyebrow'
import {heading} from './heading'
import {imageBlock} from './image'
import {list} from './list'
import {featuredProduct} from './featuredProduct'
import {interactiveMap} from './interactiveMap'
import {leadershipGrid} from './leadershipGrid'
import {postGrid} from './postGrid'
import {productList} from './productList'
import {logoMarquee} from './logoMarquee'
import {maximumWidth} from './maximumWidth'
import {paragraph} from './paragraph'
import {palette, responsiveSpace, styleGroups} from './textStyle'
import {GradientInput} from '../../components/GradientInput'
import {isSafeGradient} from '../../components/gradient'

function requireAltWithImage(alt: string | undefined, context: {parent?: unknown}) {
  const parent = context.parent as {asset?: unknown} | undefined
  if (parent?.asset && !alt) return 'Add alternative text for this image'
  return true
}

export const section = defineType({
  name: 'section',
  title: 'Section',
  type: 'object',
  icon: BlockElementIcon,
  groups: styleGroups,
  fieldsets: [
    {name: 'background', title: 'Background', options: {collapsible: true, collapsed: false}},
    {name: 'spacing', title: 'Spacing', options: {collapsible: true, collapsed: true}},
    {name: 'visibility', title: 'Visibility', options: {collapsible: true, collapsed: true}},
  ],
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      group: 'content',
      description: 'Shown in the Studio list. It is not displayed on the page.',
    }),
    defineField({
      name: 'anchor',
      title: 'Anchor',
      type: 'string',
      group: 'content',
      description: 'Optional link target, such as manufacturers.',
      validation: (rule) =>
        rule.custom((value) => {
          if (!value) return true
          return (
            /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) || 'Use lowercase letters, numbers, and hyphens'
          )
        }),
    }),
    defineField({
      name: 'content',
      title: 'Content',
      type: 'array',
      group: 'content',
      description: 'Blocks inside this section.',
      of: [
        defineArrayMember({type: heading.name}),
        defineArrayMember({type: eyebrow.name}),
        defineArrayMember({type: paragraph.name}),
        defineArrayMember({type: button.name}),
        defineArrayMember({type: buttons.name}),
        defineArrayMember({type: list.name}),
        defineArrayMember({type: imageBlock.name}),
        defineArrayMember({type: logoMarquee.name}),
        defineArrayMember({type: featuredProduct.name}),
        defineArrayMember({type: interactiveMap.name}),
        defineArrayMember({type: productList.name}),
        defineArrayMember({type: leadershipGrid.name}),
        defineArrayMember({type: postGrid.name}),
        defineArrayMember({type: contactForm.name}),
        defineArrayMember({type: columns.name}),
        defineArrayMember({type: maximumWidth.name}),
      ],
    }),
    defineField({
      name: 'width',
      title: 'Width',
      type: 'string',
      group: 'content',
      initialValue: 'boxed',
      options: {
        list: [
          {title: 'Boxed', value: 'boxed'},
          {title: 'Full', value: 'full'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    defineField({
      name: 'height',
      title: 'Height',
      type: 'number',
      group: 'style',
      description: 'Minimum height as a percentage of the viewport, from 0 to 100.',
      validation: (rule) => rule.min(0).max(100),
    }),
    defineField({
      name: 'display',
      title: 'Display',
      type: 'string',
      group: 'style',
      initialValue: 'block',
      options: {
        list: [
          {title: 'Block', value: 'block'},
          {title: 'Flex', value: 'flex'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    defineField({
      name: 'verticalAlign',
      title: 'Align content',
      type: 'string',
      group: 'style',
      initialValue: 'start',
      hidden: ({parent}) => parent?.display !== 'flex',
      options: {
        list: [
          {title: 'Top', value: 'start'},
          {title: 'Center', value: 'center'},
          {title: 'Bottom', value: 'end'},
          {title: 'Space between', value: 'between'},
          {title: 'Space evenly', value: 'evenly'},
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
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
      name: 'backgroundGradient',
      title: 'Background gradient',
      type: 'string',
      group: 'style',
      fieldset: 'background',
      components: {input: GradientInput},
      validation: (rule) =>
        rule.custom((value) => {
          if (!value) return true
          return isSafeGradient(value) || 'Use a linear or radial gradient'
        }),
    }),
    defineField({
      name: 'defaultGradient',
      title: 'Default gradient',
      type: 'boolean',
      group: 'style',
      fieldset: 'background',
      initialValue: false,
      description: 'Dark fade from the top and left, matching the hero overlay.',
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
    responsiveSpace('minHeight', 'Minimum height'),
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
    select: {title: 'name', heading: 'content.0.text', label: 'content.0.label'},
    prepare({title, heading, label}) {
      return {title: title || heading || label || 'Section', subtitle: 'Section'}
    },
  },
})
