import {DocumentIcon} from '@sanity/icons/Document'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {button} from './blocks/button'
import {buttons} from './blocks/buttons'
import {contactForm} from './blocks/contactForm'
import {columns} from './blocks/columns'
import {eyebrow} from './blocks/eyebrow'
import {heading} from './blocks/heading'
import {hero} from './blocks/hero'
import {imageBlock} from './blocks/image'
import {list} from './blocks/list'
import {featuredProduct} from './blocks/featuredProduct'
import {interactiveMap} from './blocks/interactiveMap'
import {leadershipGrid} from './blocks/leadershipGrid'
import {productList} from './blocks/productList'
import {logoMarquee} from './blocks/logoMarquee'
import {maximumWidth} from './blocks/maximumWidth'
import {paragraph} from './blocks/paragraph'
import {section} from './blocks/section'

export const page = defineType({
  name: 'page',
  type: 'document',
  icon: DocumentIcon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'content',
      description: 'The page URL. Contact Us becomes /contact-us.',
      options: {source: 'title', maxLength: 96},
      hidden: ({document}) => {
        const id = document?._id?.replace(/^drafts\./, '')
        return id === 'home' || id === 'notFound'
      },
      validation: (rule) =>
        rule.custom(async (slug, context) => {
          const id = context.document?._id?.replace(/^drafts\./, '')
          if (id === 'home' || id === 'notFound') return true
          const current = slug?.current
          if (!current) return 'Add a slug so this page has a URL'
          if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(current)) {
            return 'Use lowercase letters, numbers, and hyphens'
          }
          if (
            current === 'home' ||
            current === 'sanity-test' ||
            current === '404' ||
            current === 'not-found' ||
            current === 'search'
          ) {
            return 'This slug is reserved'
          }
          const client = context.getClient({apiVersion: '2026-02-01'})
          const existing = await client.fetch<number>(
            `count(*[_type == "page" && slug.current == $slug && !(_id in [$id, "drafts." + $id])])`,
            {slug: current, id},
          )
          return existing === 0 || 'Slug already exists'
        }),
    }),
    defineField({
      name: 'pageBuilder',
      type: 'array',
      title: 'Page builder',
      group: 'content',
      of: [
        defineArrayMember({type: hero.name}),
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
        defineArrayMember({type: contactForm.name}),
        defineArrayMember({type: section.name}),
        defineArrayMember({type: columns.name}),
        defineArrayMember({type: maximumWidth.name}),
      ],
    }),
    defineField({
      name: 'seo',
      type: 'seo',
      title: 'SEO',
      group: 'seo',
      options: {collapsible: false},
    }),
  ],
  preview: {
    select: {title: 'title', slug: 'slug.current'},
    prepare({title, slug}: {title?: string; slug?: string}) {
      return {title: title || 'Page', subtitle: slug ? `/${slug}` : undefined}
    },
  },
})
