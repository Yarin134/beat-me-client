import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Chip } from '@mui/material'
import { useSession } from '../data'
import { usePlayer } from '../components/Player'
import { SongList } from '../components/Songs'
import { Artists } from './Profile'

export function Library() {
  const { profile, catalog } = useSession()
  const { history } = usePlayer()
  const [tab, setTab] = useState('Favorites')
  const [query, search] = useState('')
  const [sort, setSort] = useState('')
  const songs = tab === 'Favorites' ? profile.favoriteIds : history
  const ids = songs.filter(id => {
    const song = catalog.songs[id]
    return `${song.title} ${catalog.artists[song.artistId].name}`.toLowerCase().includes(query.trim().toLowerCase())
  })
  if (sort === 'title') ids.sort((a, b) => catalog.songs[a].title.localeCompare(catalog.songs[b].title))
  if (sort === 'bpm') ids.sort((a, b) => catalog.songs[a].bpm - catalog.songs[b].bpm)

  return <>
    <h1>My library</h1>
    <div className="chips">{['Favorites', 'Artists', 'Recently played'].map(label =>
      <Chip key={label} label={label} aria-pressed={tab === label} color={tab === label ? 'primary' : 'default'}
        onClick={() => { setTab(label); search(''); setSort('') }} />)}</div>
    {tab === 'Artists' ? <section>
      <div className="section-head"><h2>Favorite artists</h2><Link className="text-link" to="/preferences">Edit</Link></div>
      <Artists ids={profile.artistIds} />
    </section> : <section>
      <div className="filters">
        <input placeholder="Filter by title or artist" aria-label="Filter library" value={query}
          onChange={event => search(event.target.value)} />
        <select aria-label="Sort songs" value={sort} onChange={event => setSort(event.target.value)}>
          <option value="">{tab === 'Favorites' ? 'Saved order' : 'Most recent'}</option>
          <option value="title">Title A–Z</option>
          <option value="bpm">BPM ↑</option>
        </select>
      </div>
      {ids.length ? <SongList ids={ids} /> : <div className="empty">
        <h2>{query ? 'No matches in this list' : tab === 'Favorites' ? 'Save songs with the heart' : 'Play a song to start your history'}</h2>
        <Link className="text-link" to="/search">Find a song</Link>
      </div>}
    </section>}
  </>
}
