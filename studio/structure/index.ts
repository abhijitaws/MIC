import {DocumentIcon} from '@sanity/icons/Document'
import {DocumentsIcon} from '@sanity/icons/Documents'
import {EarthGlobeIcon} from '@sanity/icons/EarthGlobe'
import {HomeIcon} from '@sanity/icons/Home'
import {ImageIcon} from '@sanity/icons/Image'
import {UsersIcon} from '@sanity/icons/Users'
import type {ComponentType} from 'react'
import type {StructureBuilder, StructureResolver} from 'sanity/structure'
import {API_VERSION, LANGUAGE_FILTER, languages, singletonId, singletonIds} from '../i18n'

const SINGLETONS = [
  'header',
  'navigation',
  'footer',
  'headerScript',
  'footerScript',
  'page',
  'post',
  'category',
  'postSettings',
  'leader',
  'leadership',
  'translation.metadata',
]

type Language = (typeof languages)[number]

function byLanguage(
  S: StructureBuilder,
  id: string,
  title: string,
  icon: ComponentType | undefined,
  child: (language: Language) => ReturnType<StructureBuilder['listItem']>,
) {
  const item = S.listItem()
    .id(id)
    .title(title)
    .child(S.list().title(title).items(languages.map(child)))
  return icon ? item.icon(icon) : item
}

function localizedSingleton(
  S: StructureBuilder,
  base: string,
  title: string,
  icon?: ComponentType,
) {
  return byLanguage(S, `${base}-languages`, title, icon, (language) =>
    S.listItem().singleton(singletonId(base, language.id)).title(language.title),
  )
}

export const structure: StructureResolver = (S) => {
  const documents = S.documentTypeListItems().filter(
    (listItem) => !SINGLETONS.includes(listItem.getId() as string),
  )

  return S.list()
    .title('Content')
    .items([
      localizedSingleton(S, 'home', 'Home', HomeIcon),
      localizedSingleton(S, 'notFound', '404', DocumentIcon),
      S.divider(),
      S.listItem()
        .title('Global')
        .id('global')
        .icon(EarthGlobeIcon)
        .child(
          S.list()
            .title('Global')
            .items([
              S.listItem()
                .title('Header')
                .id('header-group')
                .icon(ImageIcon)
                .child(
                  S.list()
                    .title('Header')
                    .items([
                      localizedSingleton(S, 'header', 'Header'),
                      localizedSingleton(S, 'navigation', 'Navigation'),
                    ]),
                ),
              localizedSingleton(S, 'footer', 'Footer'),
              S.listItem().singleton('headerScript'),
              S.listItem().singleton('footerScript'),
            ]),
        ),
      S.divider(),
      byLanguage(S, 'pages', 'Pages', DocumentIcon, (language) =>
        S.listItem()
          .id(`pages-${language.id}`)
          .title(language.title)
          .schemaType('page')
          .child(
            S.documentTypeList('page')
              .title(`Pages (${language.title})`)
              .apiVersion(API_VERSION)
              .filter(
                `_type == "page" && ${LANGUAGE_FILTER} && !(_id in $singletons) && !(_id in $drafts)`,
              )
              .params({
                language: language.id,
                singletons: singletonIds(['home', 'notFound']),
                drafts: singletonIds(['home', 'notFound']).map((id) => `drafts.${id}`),
              })
              .initialValueTemplates([S.initialValueTemplateItem(`page-${language.id}`)]),
          ),
      ),
      byLanguage(S, 'leaders', 'Leadership', UsersIcon, (language) =>
        S.listItem()
          .id(`leaders-${language.id}`)
          .title(language.title)
          .child(
            S.documentList()
              .title(`Leadership (${language.title})`)
              .apiVersion(API_VERSION)
              .filter(`_type in ["leader", "leadership"] && ${LANGUAGE_FILTER}`)
              .params({language: language.id})
              .defaultOrdering([{field: 'order', direction: 'asc'}])
              .initialValueTemplates([S.initialValueTemplateItem(`leader-${language.id}`)]),
          ),
      ),
      S.listItem()
        .title('Posts')
        .id('posts')
        .icon(DocumentsIcon)
        .child(
          S.list()
            .title('Posts')
            .items([
              byLanguage(S, 'all-posts', 'All posts', DocumentsIcon, (language) =>
                S.listItem()
                  .id(`posts-${language.id}`)
                  .title(language.title)
                  .schemaType('post')
                  .child(
                    S.documentTypeList('post')
                      .title(`Posts (${language.title})`)
                      .apiVersion(API_VERSION)
                      .filter(`_type == "post" && ${LANGUAGE_FILTER}`)
                      .params({language: language.id})
                      .defaultOrdering([{field: 'publishedAt', direction: 'desc'}])
                      .initialValueTemplates([S.initialValueTemplateItem(`post-${language.id}`)]),
                  ),
              ),
              S.documentTypeListItem('category').title('Categories'),
              S.divider(),
              localizedSingleton(S, 'postSettings', 'Post settings'),
            ]),
        ),
      ...(documents.length > 0 ? [S.divider(), ...documents] : []),
    ])
}
