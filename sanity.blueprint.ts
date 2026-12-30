import {defineBlueprint, defineDocumentFunction} from '@sanity/blueprints'

const types = ['page', 'post', 'leader', 'leadership', 'header', 'navigation', 'footer', 'postSettings']

export default defineBlueprint({
  resources: [
    defineDocumentFunction({
      name: 'auto-translate',
      displayName: 'Auto-translate English content',
      // Large pages can take a minute or more to translate.
      timeout: 600,
      event: {
        on: ['create', 'update'],
        resource: {type: 'dataset', id: '0hjsd9hx.production'},
        // Only English changes trigger this, so its own writes never loop.
        filter: `(_type in ${JSON.stringify(types)} && coalesce(language, "en") == "en") || (_type == "category" && delta::changedAny(title))`,
        projection: '{_id}',
      },
    }),
  ],
})
