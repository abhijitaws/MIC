import {defineField} from 'sanity'

export const palette = [
  {title: 'Brand Primary', value: '#000D1D'},
  {title: 'Brand Secondary', value: '#00A896'},
  {title: 'Dark Gray', value: '#323232'},
  {title: 'Gray 25', value: '#F0F3F7'},
  {title: 'Gray 50', value: '#F4F4F4'},
  {title: 'Gray 100', value: '#A0A7B3'},
  {title: 'Gray 200', value: '#9CA3AF'},
  {title: 'Gray 300', value: '#D3D3D3'},
  {title: 'Steel Blue', value: '#414955'},
  {title: 'Dark Blue', value: '#10243E'},
  {title: 'White', value: '#ffffff'},
  {title: 'Black', value: '#000000'},
]

const weights = [
  {title: 'Regular', value: 400},
  {title: 'Medium', value: 500},
  {title: 'Semibold', value: 600},
  {title: 'Bold', value: 700},
]

const aligns = [
  {title: 'Left', value: 'left'},
  {title: 'Center', value: 'center'},
  {title: 'Right', value: 'right'},
]

const transforms = [
  {title: 'None', value: 'none'},
  {title: 'Uppercase', value: 'uppercase'},
  {title: 'Lowercase', value: 'lowercase'},
  {title: 'Capitalize', value: 'capitalize'},
]

export function colorField(name: string, title: string, initialValue?: string) {
  return defineField({
    name,
    title,
    type: 'string',
    group: 'style',
    options: {list: palette},
    ...(initialValue ? {initialValue} : {}),
  })
}

function viewport(name: 'desktop' | 'tablet' | 'mobile', title: string, collapsed: boolean) {
  return defineField({
    name,
    title,
    type: 'object',
    group: 'style',
    fieldset: 'typography',
    options: {collapsible: true, collapsed},
    fields: [
      defineField({
        name: 'fontSize',
        title: 'Font size',
        type: 'number',
        description: 'Pixels.',
        validation: (rule) => rule.min(8).max(160),
      }),
      defineField({
        name: 'lineHeight',
        title: 'Line height',
        type: 'number',
        description: 'Unitless, such as 1.4.',
        validation: (rule) => rule.min(0.8).max(3),
      }),
      defineField({
        name: 'letterSpacing',
        title: 'Letter spacing',
        type: 'number',
        description: 'Pixels.',
        validation: (rule) => rule.min(-5).max(20),
      }),
      defineField({
        name: 'fontWeight',
        title: 'Weight',
        type: 'number',
        options: {list: weights},
      }),
      defineField({
        name: 'textAlign',
        title: 'Alignment',
        type: 'string',
        options: {list: aligns, layout: 'radio', direction: 'horizontal'},
      }),
      defineField({
        name: 'textTransform',
        title: 'Case',
        type: 'string',
        options: {list: transforms},
      }),
    ],
  })
}

export function responsiveSpace(name: string, title: string) {
  return defineField({
    name,
    title,
    type: 'object',
    group: 'style',
    fieldset: 'spacing',
    options: {collapsible: true, collapsed: true, columns: 3},
    fields: [
      defineField({name: 'desktop', title: 'Desktop', type: 'number', validation: (rule) => rule.min(0).max(400)}),
      defineField({name: 'tablet', title: 'Tablet', type: 'number', validation: (rule) => rule.min(0).max(400)}),
      defineField({name: 'mobile', title: 'Mobile', type: 'number', validation: (rule) => rule.min(0).max(400)}),
    ],
  })
}

export const styleGroups = [
  {name: 'content', title: 'Content', default: true},
  {name: 'style', title: 'Style'},
]

export const styleFieldsets = [
  {name: 'typography', title: 'Typography', options: {collapsible: true, collapsed: false}},
  {name: 'spacing', title: 'Spacing', options: {collapsible: true, collapsed: true}},
  {name: 'visibility', title: 'Visibility', options: {collapsible: true, collapsed: true}},
]

export function textStyleFields() {
  return [
    defineField({
      name: 'fontFamily',
      title: 'Font',
      type: 'string',
      group: 'style',
      fieldset: 'typography',
      options: {
        list: [
          {title: 'Loew', value: 'loew'},
          {title: 'Arial', value: 'arial'},
          {title: 'Georgia', value: 'georgia'},
        ],
      },
    }),
    viewport('desktop', 'Desktop', false),
    viewport('tablet', 'Tablet, 1024px and below', true),
    viewport('mobile', 'Mobile, 767px and below', true),
    responsiveSpace('marginTop', 'Space above'),
    responsiveSpace('marginBottom', 'Space below'),
    responsiveSpace('maxWidth', 'Max width'),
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
