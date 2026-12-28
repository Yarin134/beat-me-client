import { catalog, demo, orderedSongs as songs } from '../mocks/catalog.ts'
import type { MusicService, Profile, Session, Song } from './contracts.ts'

const storageKey = 'beat-me.profile.v1'
const ids = (tracks: Song[]) => tracks.map(song => song.id)
const wait = () => new Promise<void>(resolve => setTimeout(resolve, 320))

function validate(profile: Profile) {
  if (!Number.isInteger(profile?.age) || profile.age < 8 || profile.age > 99) {
    throw new Error('Enter a whole number from 8 to 99.')
  }
  function check(values: string[], table: object, label: string) {
    if (!Array.isArray(values) || new Set(values).size !== values.length ||
        values.some(id => typeof id !== 'string' || !Object.hasOwn(table, id))) {
      throw new Error(`Invalid or duplicate ${label}.`)
    }
  }
  check(profile.genreIds, catalog.genres, 'genre')
  check(profile.artistIds, catalog.artists, 'artist')
  check(profile.favoriteIds, catalog.songs, 'song')
  if (!profile.genreIds.length) throw new Error('Pick at least one genre.')
}

function session(profile: Profile): Session {
  validate(profile)
  const updated = { ...catalog.songs }
  for (const song of songs) {
    const delta = Number(profile.favoriteIds.includes(song.id)) - Number(demo.favoriteIds.includes(song.id))
    if (delta) updated[song.id] = { ...song, likes: song.likes + delta }
  }
  return { catalog: { ...catalog, songs: updated }, profile }
}

function matches(genreIds: string[], artistIds: string[]) {
  return songs.filter(song => genreIds.includes(song.genreId) || artistIds.includes(song.artistId))
}

export function createMock(getStorage: () => Pick<Storage, 'getItem' | 'setItem'>): MusicService {
  function read(): Profile {
    const saved = getStorage().getItem(storageKey)
    if (saved === null) return demo
    const profile = JSON.parse(saved)
    validate(profile)
    return profile
  }

  function save(profile: Profile) {
    const result = session(profile)
    getStorage().setItem(storageKey, JSON.stringify(profile))
    return result
  }

  return {
    async load() {
      await wait()
      return session(read())
    },
    async saveProfile(profile) {
      await wait()
      return save(profile)
    },
    async setFavorite(id, selected) {
      await wait()
      if (!Object.hasOwn(catalog.songs, id)) throw new Error('Unknown song.')
      const profile = read()
      const favorites = new Set(profile.favoriteIds)
      if (selected) favorites.add(id)
      else favorites.delete(id)
      return save({ ...profile, favoriteIds: [...favorites] })
    },
    async ageRange(age) {
      await wait()
      if (!Number.isInteger(age) || age < 8 || age > 99) throw new Error('Invalid age.')
      const start = Math.floor(age / 10) * 10
      return [Math.max(8, start), start + 9]
    },
    async offerSongs(genres, artists) {
      await wait()
      const choices = matches(genres, artists)
      choices.sort((a, b) => Number(artists.includes(b.artistId)) - Number(artists.includes(a.artistId)))
      return ids(choices.slice(0, 12))
    },
    async matchGenres(profile) {
      await wait()
      return ids(matches(profile.genreIds, [])).filter(id => !profile.favoriteIds.includes(id))
    },
    async recommend(profile, range) {
      await wait()
      if (profile.age < range[0] || profile.age > range[1]) throw new Error('Age range mismatch.')
      const genres = [...profile.genreIds, ...profile.favoriteIds.map(id => catalog.songs[id].genreId)]
      const candidates = matches(genres, profile.artistIds)
      const fresh = (song: Song) => !profile.favoriteIds.includes(song.id)
      const ranked = candidates.filter(fresh)
      if (ranked.length < 3) ranked.push(...songs.filter(song => fresh(song) && !candidates.includes(song)))
      return ids(ranked.slice(0, 10))
    },
    async activitySongs(id) {
      await wait()
      const activity = catalog.activities.find(item => item.id === id)
      if (!activity?.bpm) throw new Error('Activity unavailable.')
      const [min, max] = activity.bpm
      return ids(songs.filter(song => song.bpm >= min && song.bpm <= max))
    },
    async search(query) {
      await wait()
      const prefix = query.trim().toLowerCase()
      if (!prefix) return { matches: [], related: [] }
      // Mock only. Python will search its own sorted index.
      const found = songs.filter(song => song.title.toLowerCase().startsWith(prefix))
        .sort((a, b) => a.title.localeCompare(b.title))
      const related = songs.filter(song => !found.includes(song) && found.some(match =>
        match.artistId === song.artistId || match.genreId === song.genreId))
      return { matches: ids(found), related: ids(related.slice(0, 5)) }
    },
  }
}
