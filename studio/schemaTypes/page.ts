import {DocumentIcon} from '@sanity/icons/Document'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {
  isTranslatedSingleton,
  languageField,
  languageLabel,
  languagePrefix,
  uniqueSlugPerLanguage,
} from '../i18n'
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
import {postGrid} from './blocks/postGrid'
import {productList} from './blocks/productList'
import {logoMarquee} from './blocks/logoMarquee'
import {maximumWidth} from './blocks/maximumWidth'
import {paragraph} from './blocks/paragraph'
import {section} from './blocks/section'

export const pageBuilderMembers = [
  hero,
  heading,
  eyebrow,
  paragraph,
  button,
  buttons,
  list,
  imageBlock,
  logoMarquee,
  featuredProduct,
  interactiveMap,
  productList,
  leadershipGrid,
  postGrid,
  contactForm,
  section,
  columns,
  maximumWidth,
].map((block) => defineArrayMember({type: block.name}))

export const page = defineType({
  name: 'page',
  type: 'document',
  icon: DocumentIcon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    languageField,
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
      options: {source: 'title', maxLength: 96, isUnique: uniqueSlugPerLanguage(['page'])},
      hidden: ({document}) => isTranslatedSingleton(document?._id),
      validation: (rule) =>
        rule.custom((slug, context) => {
          if (isTranslatedSingleton(context.document?._id)) return true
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
            current === 'search' ||
            ['en', 'es', 'pt-br', 'pt'].includes(current)
          ) {
            return 'This slug is reserved'
          }
          return true
        }),
    }),
    defineField({
      name: 'pageBuilder',
      type: 'array',
      title: 'Page builder',
      group: 'content',
      of: pageBuilderMembers,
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
    select: {title: 'title', slug: 'slug.current', language: 'language'},
    prepare({title, slug, language}: {title?: string; slug?: string; language?: string}) {
      return {
        title: title || 'Page',
        subtitle: [languageLabel(language), slug ? `${languagePrefix(language)}/${slug}` : '']
          .filter(Boolean)
          .join(' · '),
      }
    },
  },
})
