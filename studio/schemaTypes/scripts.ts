import {CodeIcon} from '@sanity/icons/Code'
import {InsertAboveIcon} from '@sanity/icons/InsertAbove'
import {InsertBelowIcon} from '@sanity/icons/InsertBelow'
import {defineArrayMember, defineField, defineType} from 'sanity'

const PUBLIC_SNIPPET =
  'Public snippets only, such as a Google tag. Paste the full snippet, including the <script> tag. Do not store API keys, tokens, or passwords here — this is published on the website.'

function scriptsField() {
  return defineField({
    name: 'scripts',
    type: 'array',
    description: PUBLIC_SNIPPET,
    of: [
      defineArrayMember({
        type: 'object',
        icon: CodeIcon,
        fields: [
          defineField({
            name: 'name',
            type: 'string',
            description: 'For editors only, for example Google tag.',
            validation: (rule) => rule.required(),
          }),
          defineField({
            name: 'code',
            type: 'text',
            rows: 8,
            validation: (rule) => rule.required(),
          }),
        ],
        preview: {
          select: {title: 'name'},
        },
      }),
    ],
  })
}

function scriptPreview(title: string) {
  return {
    select: {scripts: 'scripts'},
    prepare({scripts}: {scripts?: unknown[]}) {
      const count = scripts?.length ?? 0
      return {
        title,
        subtitle: count === 1 ? '1 snippet' : `${count} snippets`,
      }
    },
  }
}

export const headerScript = defineType({
  name: 'headerScript',
  title: 'Header scripts',
  type: 'document',
  icon: InsertAboveIcon,
  fields: [scriptsField()],
  preview: scriptPreview('Header scripts'),
})

export const footerScript = defineType({
  name: 'footerScript',
  title: 'Footer scripts',
  type: 'document',
  icon: InsertBelowIcon,
  fields: [scriptsField()],
  preview: scriptPreview('Footer scripts'),
})
