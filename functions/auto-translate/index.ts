import {createClient} from '@sanity/client'
import {documentEventHandler} from '@sanity/functions'
import {syncDocument} from './sync.ts'

export const handler = documentEventHandler<{_id: string}>(async ({context, event}) => {
  const client = createClient({
    ...context.clientOptions,
    apiVersion: '2026-02-01',
    useCdn: false,
    perspective: 'raw',
  })

  const options = context.local ? {dryRun: true, languages: ['es']} : {}
  console.log(await syncDocument(client, event.data._id, options))
})
