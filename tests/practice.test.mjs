import assert from 'node:assert/strict'
import { test } from 'node:test'
import { caseFilters, caseListUrl, drillUrl } from '../src/components/algorithms/caseNavigation.ts'
import { practicePool } from '../src/components/learning/practicePool.ts'

test('a drill returns to the same filtered library or learning page after changing pools', () => {
  const params = new URLSearchParams({ puzzle: '333', method: 'roux', set: 'cmll', group: 'Sune', q: "R U'", favorites: '1', mastery: 'learning', page: '2' })
  const url = drillUrl(params, 'case-1', 'algorithms')
  const drill = new URL(url, 'https://example.org').searchParams
  assert.equal(drill.get('case'), 'case-1')
  drill.set('pool', 'review')
  assert.equal(caseListUrl(drill, true), '/?' + params)
  assert.equal(caseListUrl(drill), '/learning?' + params)
  assert.equal(caseFilters(params, { q: '' }).has('page'), false)
  assert.equal(params.get('page'), '2')
})

test('pools intersect the supplied collection and categories using canonical mastery and favorites', () => {
  const cases = ['new', 'unlearned', 'learning', 'done', 'other-category', 'unchecked'].map(id => ({
    id, category: id === 'other-category' ? 'PLL' : 'OLL',
    verificationStatus: id === 'unchecked' ? 'unverified' : 'model-verified',
  }))
  const workspace = {
    favorites: ['elsewhere', 'done', 'other-category', 'unchecked'],
    learning: { unlearned: 'not-learned', learning: 'learning', done: 'mastered', elsewhere: 'learning' },
  }
  const ids = pool => practicePool(cases, ['OLL'], pool, ['elsewhere', 'new'], workspace).map(item => item.id)
  assert.deepEqual(ids('unlearned'), ['new', 'unlearned'])
  assert.deepEqual(ids('review'), ['learning'])
  assert.deepEqual(ids('favorites'), ['done'])
  assert.deepEqual(ids('selected'), ['new'])
  assert.deepEqual(practicePool(cases, [], 'all', [], workspace), [])
})
