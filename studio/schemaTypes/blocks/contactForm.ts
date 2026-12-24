import {EnvelopeIcon} from '@sanity/icons/Envelope'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {validateUrl} from '../navigation'
import {palette, responsiveSpace, styleGroups} from './textStyle'

function formField(name: string, title: string, label: string, placeholder: string) {
  return defineField({
    name,
    title,
    type: 'object',
    group: 'content',
    fields: [
      defineField({
        name: 'label',
        type: 'string',
        initialValue: label,
        validation: (rule) => rule.required(),
      }),
      defineField({
        name: 'placeholder',
        type: 'string',
        initialValue: placeholder,
      }),
    ],
  })
}

export const contactForm = defineType({
  name: 'contactForm',
  title: 'Contact form',
  type: 'object',
  icon: EnvelopeIcon,
  groups: styleGroups,
  fieldsets: [
    {name: 'fields', title: 'Fields', options: {collapsible: true, collapsed: false}},
    {name: 'messages', title: 'Messages', options: {collapsible: true, collapsed: true}},
    {name: 'background', title: 'Background', options: {collapsible: true, collapsed: false}},
    {name: 'spacing', title: 'Spacing', options: {collapsible: true, collapsed: true}},
    {name: 'visibility', title: 'Visibility', options: {collapsible: true, collapsed: true}},
  ],
  fields: [
    defineField({
      ...formField('firstName', 'First name', 'First Name', 'Enter First Name'),
      fieldset: 'fields',
    }),
    defineField({
      ...formField('lastName', 'Last name', 'Last Name', 'Enter Last Name'),
      fieldset: 'fields',
    }),
    defineField({
      ...formField('email', 'Email', 'Email', 'Enter Email Address'),
      fieldset: 'fields',
    }),
    defineField({
      ...formField('phone', 'Phone', 'Phone', 'Enter Phone Number'),
      fieldset: 'fields',
    }),
    defineField({
      ...formField('company', 'Company', 'Company', 'Enter Company Name'),
      fieldset: 'fields',
    }),
    defineField({
      ...formField('region', 'Region', 'Region', 'Select your region'),
      fieldset: 'fields',
    }),
    defineField({
      name: 'regions',
      title: 'Regions',
      type: 'array',
      group: 'content',
      fieldset: 'fields',
      description: 'Options shown in the region menu. Leave empty to use the default list.',
      of: [defineArrayMember({type: 'string'})],
      initialValue: [
        'North America',
        'Central America',
        'Caribbean',
        'South America',
        'Europe',
        'Africa',
        'Other',
      ],
    }),
    defineField({
      ...formField('message', 'Message', 'Message', 'Enter Message'),
      fieldset: 'fields',
    }),
    defineField({
      name: 'submitLabel',
      title: 'Submit label',
      type: 'string',
      group: 'content',
      initialValue: 'Submit',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'privacyText',
      title: 'Privacy note',
      type: 'string',
      group: 'content',
      initialValue:
        '*By submitting, the data provided will be used to perform your request according to the',
    }),
    defineField({
      name: 'privacyLabel',
      title: 'Privacy link label',
      type: 'string',
      group: 'content',
      initialValue: 'Privacy Policy',
    }),
    defineField({
      name: 'privacyHref',
      title: 'Privacy link',
      type: 'string',
      group: 'content',
      initialValue: '/privacy-policy',
      description: 'A site path such as /privacy-policy, or a full URL.',
      validation: (rule) => rule.custom(validateUrl),
    }),
    defineField({
      name: 'submitUrl',
      title: 'Submit URL',
      type: 'string',
      group: 'content',
      description:
        'Optional endpoint that receives the form. Use a path such as /api/contact, or a full URL. Leave empty to confirm locally after validation.',
      validation: (rule) => rule.custom(validateUrl),
    }),
    defineField({
      name: 'successMessage',
      title: 'Success message',
      type: 'string',
      group: 'content',
      fieldset: 'messages',
      initialValue: 'Thank you. We received your message and will be in touch shortly.',
    }),
    defineField({
      name: 'errorMessage',
      title: 'Error message',
      type: 'string',
      group: 'content',
      fieldset: 'messages',
      initialValue: 'Something went wrong. Please try again.',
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
    select: {title: 'submitLabel'},
    prepare({title}) {
      return {title: title || 'Contact form', subtitle: 'Contact form'}
    },
  },
})
