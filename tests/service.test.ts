import test from 'node:test'
import assert from 'node:assert/strict'
import { createMock } from '../src/services/mock.ts'
import { catalog, demo } from '../src/mocks/catalog.ts'

function service() {
  let saved: string | null = null
  return createMock(() => ({
    getItem: () => saved,
    setItem: (_, value) => { saved = value },
  }))
}

test('prefix results exclude related songs and preserve the source order', async () => {
  const api = service()
  const before = Object.keys(catalog.songs)
  const [short, exact, multi, empty] = await Promise.all(['B', ' Believer ', 'run', 'xxxxx'].map(api.search))
  assert.ok(short.matches.includes('blinding_lights'))
  assert.deepEqual(exact.matches, ['believer'])
  assert.ok(exact.related.includes('demons'))
  assert.deepEqual(multi.matches, ['run', 'run_for_cover', 'runaway'])
  assert.ok(multi.related.every(id => !multi.matches.includes(id)))
  assert.deepEqual(empty, { matches: [], related: [] })
  assert.deepEqual(Object.keys(catalog.songs), before)
})

test('likes are idempotent, persist and roll back to baseline on unlike', async () => {
  const api = service()
  const baseline = catalog.songs.believer.likes
  await api.setFavorite('believer', true)
  const twice = await api.setFavorite('believer', true)
  assert.equal(twice.catalog.songs.believer.likes, baseline + 1)
  assert.equal((await api.load()).profile.favoriteIds.filter(id => id === 'believer').length, 1)
  assert.equal((await api.setFavorite('believer', false)).catalog.songs.believer.likes, baseline)
})

test('invalid profiles never overwrite saved preferences', async () => {
  const api = service()
  await api.saveProfile({ ...demo, age: 8 })
  await Promise.all([7, 100, 9.5].map(age => assert.rejects(api.saveProfile({ ...demo, age }), /whole number/)))
  await assert.rejects(api.saveProfile({ ...demo, genreIds: ['missing'] }), /genre/)
  assert.equal((await api.load()).profile.age, 8)
  assert.deepEqual(await api.ageRange(99), [90, 99])
})

test('activity lists stay in range and personalized picks exclude favorites', async () => {
  const api = service()
  await Promise.all(catalog.activities.map(async activity => {
    const ids = await api.activitySongs(activity.id)
    assert.ok(ids.length)
    const [min, max] = activity.bpm!
    assert.ok(ids.every(id => catalog.songs[id].bpm >= min && catalog.songs[id].bpm <= max))
  }))
  const picks = await api.recommend(demo, await api.ageRange(demo.age))
  assert.ok(picks.length >= 3 && picks.length <= 10)
  assert.ok(picks.every(id => !demo.favoriteIds.includes(id)))
  await assert.rejects(api.activitySongs('missing'), /unavailable/)
})
