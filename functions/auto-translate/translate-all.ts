// Translates every published English document. Safe to rerun: finished work is skipped.
// npm run translate -- --dry-run --only=header --lang=es
import {getCliClient} from 'sanity/cli'
import {SINGLETON_IDS} from './config.ts'
import {SOURCE_FILTER, syncDocument} from './sync.ts'

const args = process.argv.slice(2)
const option = (name: string) => args.find((arg) => arg.startsWith(`--${name}=`))?.split('=')[1].split(',')
const dryRun = args.includes('--dry-run')

const client = getCliClient({apiVersion: '2026-02-01', useCdn: false, perspective: 'raw'})

// Pages and site chrome first, so the main navigation is translated early.
const docs: {_id: string; _type: string}[] = await client.fetch(
  `*[${SOURCE_FILTER} && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]{_id, _type}`,
)
const rank = (doc: {_id: string; _type: string}) =>
  SINGLETON_IDS.includes(doc._id) ? 0 : doc._type === 'page' ? 1 : 2
const ids: string[] = option('only') ?? docs.sort((a, b) => rank(a) - rank(b)).map((doc) => doc._id)
console.log(`Translating ${ids.length} documents`)

const queue = [...ids]
let failed = 0
async function worker() {
  for (let id = queue.shift(); id; id = queue.shift()) {
    try {
      console.log(await syncDocument(client, id, {dryRun, languages: option('lang')}))
    } catch (error: any) {
      failed++
      console.error(`${id}: failed - ${error?.message ?? error}`)
    }
  }
}
await Promise.all([worker(), worker(), worker(), worker()])
if (failed) {
  console.error(`${failed} documents failed. Run the command again to retry them.`)
  process.exit(1)
}
console.log('Done')
