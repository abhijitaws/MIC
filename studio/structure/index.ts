import {DocumentIcon} from '@sanity/icons/Document'
import {DocumentsIcon} from '@sanity/icons/Documents'
import {EarthGlobeIcon} from '@sanity/icons/EarthGlobe'
import {HomeIcon} from '@sanity/icons/Home'
import {ImageIcon} from '@sanity/icons/Image'
import {UsersIcon} from '@sanity/icons/Users'
import type {StructureResolver} from 'sanity/structure'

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
]

export const structure: StructureResolver = (S) => {
  const documents = S.documentTypeListItems().filter(
    (listItem) => !SINGLETONS.includes(listItem.getId() as string),
  )

  return S.list()
    .title('Content')
    .items([
      S.listItem().singleton('home').icon(HomeIcon),
      S.listItem().singleton('notFound').title('404').icon(DocumentIcon),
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
                      S.listItem().singleton('header'),
                      S.listItem().singleton('navigation'),
                    ]),
                ),
              S.listItem().singleton('footer'),
              S.listItem().singleton('headerScript'),
              S.listItem().singleton('footerScript'),
            ]),
        ),
      S.divider(),
      S.listItem()
        .title('Pages')
        .icon(DocumentIcon)
        .child(
          S.documentTypeList('page')
            .title('Pages')
            .filter('_type == "page" && !(_id in ["home", "drafts.home", "notFound", "drafts.notFound"])'),
        ),
      S.listItem()
        .title('Leadership')
        .icon(UsersIcon)
        .child(
          S.documentList()
            .title('Leadership')
            .filter('_type in ["leader", "leadership"]')
            .defaultOrdering([{field: 'order', direction: 'asc'}])
            .initialValueTemplates([S.initialValueTemplateItem('leader')]),
        ),
      S.listItem()
        .title('Posts')
        .id('posts')
        .icon(DocumentsIcon)
        .child(
          S.list()
            .title('Posts')
            .items([
              S.listItem()
                .title('All posts')
                .schemaType('post')
                .child(
                  S.documentTypeList('post')
                    .title('All posts')
                    .defaultOrdering([{field: 'publishedAt', direction: 'desc'}]),
                ),
              S.documentTypeListItem('category').title('Categories'),
              S.divider(),
              S.listItem().singleton('postSettings'),
            ]),
        ),
      ...(documents.filter((item) => item.getId() !== 'leader' && item.getId() !== 'leadership').length > 0
        ? [S.divider(), ...documents.filter((item) => item.getId() !== 'leader' && item.getId() !== 'leadership')]
        : []),
    ])
}
