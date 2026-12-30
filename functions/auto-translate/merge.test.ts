import assert from 'node:assert/strict'
import {test} from 'node:test'
import {merge, planTargets, reader, type Obj} from './merge.ts'

const block = (_key: string, text: string) => ({_key, _type: 'block', children: [{_key: 's', _type: 'span', text}]})
const english: Obj = {
  title: 'Hello',
  excerpt: 'Intro',
  href: '/a',
  body: [block('b1', 'One'), block('b2', 'Two')],
}
const upper = (doc: Obj) =>
  reader(doc, JSON.parse(JSON.stringify(doc).replace(/"(Hello|Intro|One|Two|Three|Hi)"/g, '"ES $1"')))

const first = merge({next: english, fresh: upper(english)})

test('translates text only', () => {
  assert.equal(first.content.title, 'ES Hello')
  assert.equal(first.content.href, '/a')
  assert.equal(first.content.body[1].children[0].text, 'ES Two')
})

test('unchanged content needs no translation', () => {
  const again = merge({next: english, current: first.content, snapshot: first.snapshot})
  assert.equal(again.needed.length, 0)
  assert.deepEqual(again.content, first.content)
})

test('keeps manual corrections and updates the rest', () => {
  const current = structuredClone(first.content)
  current.title = 'Hola'
  current.body = [current.body[0], block('mine', 'Mío')]
  const next = {...english, title: 'Hi', excerpt: 'Three', href: '/b', body: [...english.body, block('b3', 'Three')]}
  const second = merge({next, current, snapshot: first.snapshot, fresh: upper(next)})
  assert.equal(second.content.title, 'Hola')
  assert.equal(second.content.excerpt, 'ES Three')
  assert.equal(second.content.href, '/b')
  assert.deepEqual(second.content.body.map((b: Obj) => b._key), ['b1', 'mine', 'b3'])

  const third = merge({next, current: second.content, snapshot: second.snapshot})
  assert.equal(third.needed.length, 0)
  assert.deepEqual(third.content, second.content)
})

test('removes what English removed', () => {
  const next = {title: 'Hello', body: [english.body[0]]}
  const result = merge({next, current: first.content, snapshot: first.snapshot})
  assert.deepEqual(Object.keys(result.content), ['title', 'body'])
  assert.equal(result.content.body.length, 1)
})

test('respects a translation written by hand', () => {
  const current = {title: 'Hola', body: [block('x', 'Uno')]}
  const result = merge({next: english, current, fresh: upper(english)})
  assert.equal(result.content.title, 'Hola')
  assert.equal(result.content.excerpt, 'ES Intro')
  assert.ok(result.content.body.some((b: Obj) => b._key === 'x'))
  const again = merge({next: {...english, title: 'Hi'}, current: result.content, snapshot: result.snapshot})
  assert.equal(again.content.title, 'Hola')
})

test('splits deeply nested paths', () => {
  const deep = ['pageBuilder', ...Array.from({length: 6}, (_, i) => [{_key: `k${i}`}, 'content']).flat()]
  const plan = planTargets([['title'], deep])
  assert.deepEqual(plan.shallow, ['title'])
  assert.equal(plan.deep.length, 1)
  assert.ok(deep.length - plan.deep[0].length < 10)
})
