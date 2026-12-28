import { IconButton } from '@mui/material'
import { Heart, Pause, Play } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { duration, time } from '../art'
import { useLike, useSession } from '../data'
import { usePlayer } from './Player'

export function Cover({ id }: { id: string }) {
  return <img className="cover" src={`/art/${id}.webp`} alt="" loading="lazy"
    onError={event => { event.currentTarget.src = '/beat.svg' }} />
}

export function Favorite({ id, count = false }: { id: string; count?: boolean }) {
  const { catalog, profile } = useSession()
  const song = catalog.songs[id]
  const request = useLike()
  const saved = profile.favoriteIds.includes(id)
  const selected = request.formData?.get('id') === id ? request.formData.get('selected') === 'true' : saved
  const likes = song.likes + Number(selected) - Number(saved)
  return <div className="favorite">
    <IconButton aria-pressed={selected} aria-label={`Favorite ${song.title}`}
      disabled={request.state !== 'idle'} onClick={() => request.submit({ id, selected: String(!selected) },
        { method: 'post', action: '/favorite' })}>
      <Heart size={19} fill={selected ? 'currentColor' : 'none'} />
    </IconButton>
    {count && <small>{likes.toLocaleString('en-US')} likes</small>}
  </div>
}

interface Tracks {
  ids: string[]
  prefix?: string
}

export function SongCards({ ids }: Tracks) {
  const { catalog } = useSession()
  const player = usePlayer()
  const reduced = useReducedMotion()
  return <div className="cards">
    {ids.map((id, index) => {
      const song = catalog.songs[id]
      const active = player.playing && player.id === id
      const Action = active ? Pause : Play
      return <motion.div className="song-card" key={id} data-active={active}
        initial={reduced ? false : { y: 16, opacity: 0.65, rotate: -2 }}
        whileInView={{ y: 0, opacity: 1, rotate: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: reduced ? 0 : 0.42, delay: reduced ? 0 : Math.min(index, 5) * 0.045, ease: 'easeOut' }}>
        <button onClick={() => player.select(id, ids)} title={song.title}
          aria-label={`${active ? 'Pause' : 'Play'} ${song.title}`}>
          <div className="sleeve">
            <Cover id={id} />
            <span className="card-play" data-active={active}><Action size={18} fill="currentColor" /></span>
          </div>
          <div className="track-text"><strong>{song.title}</strong><small>{catalog.artists[song.artistId].name}</small></div>
        </button>
        <Favorite id={id} />
      </motion.div>
    })}
  </div>
}

export function SongList({ ids, prefix = '' }: Tracks) {
  const { catalog } = useSession()
  const player = usePlayer()
  if (!ids.length) return <p role="status" className="empty">No songs here yet.</p>
  return <ol className="songs">
    {ids.map(id => {
      const song = catalog.songs[id]
      const active = player.playing && player.id === id
      const Action = active ? Pause : Play
      return <li key={id}>
        <button aria-label={`${active ? 'Pause' : 'Play'} ${song.title}`} onClick={() => player.select(id, ids)}>
          <Cover id={id} />
          <span className="track-text">
            <strong>{prefix && <mark>{song.title.slice(0, prefix.length)}</mark>}{song.title.slice(prefix.length)}</strong>
            <small>{catalog.artists[song.artistId].name}</small>
          </span>
          <span className="genre">{catalog.genres[song.genreId]}</span>
          <span>{song.bpm} BPM</span>
          <span className="duration">{time(duration(id))}</span>
          <Action size={17} fill="currentColor" />
        </button>
        <Favorite id={id} count />
      </li>
    })}
  </ol>
}
