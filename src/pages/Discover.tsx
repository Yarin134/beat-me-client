import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useSpring } from 'motion/react'
import { Button, IconButton } from '@mui/material'
import { ArrowRight, BookOpen, Car, ChevronLeft, ChevronRight, Footprints, Moon, Pause, Play } from 'lucide-react'
import { Link, useLoaderData, useParams, type LoaderFunctionArgs } from 'react-router-dom'
import { backdrop } from '../art'
import { Cover, Favorite, SongCards, SongList } from '../components/Songs'
import { usePlayer } from '../components/Player'
import { useSession } from '../data'
import { music } from '../services'

const symbols = new Map([
  ['running', Footprints], ['driving', Car], ['resting', Moon], ['studying', BookOpen],
])

function Spotlight({ ids }: { ids: string[] }) {
  const [index, change] = useState(0)
  const reduced = useReducedMotion()
  const tilt = useSpring(0, { stiffness: 130, damping: 18 })
  const drift = useSpring(0, { stiffness: 95, damping: 20 })
  const { catalog } = useSession()
  const player = usePlayer()
  const id = ids[index % ids.length]
  const song = catalog.songs[id]
  const playing = player.id === id && player.playing
  const Action = playing ? Pause : Play
  return <section aria-label="Featured songs" className="spotlight stage" data-playing={playing}
    onPointerMove={event => {
      if (reduced || event.pointerType !== 'mouse') return
      const bounds = event.currentTarget.getBoundingClientRect()
      tilt.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 16)
      drift.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 18)
    }}
    onPointerLeave={() => { tilt.set(0); drift.set(0) }}>
    <AnimatePresence initial={false}>
      <motion.div className="stage-art" key={id} aria-hidden="true"
        style={{ backgroundImage: `url(${backdrop(id)})` }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0 : 0.45 }} />
    </AnimatePresence>
    <motion.div className="pressing" style={reduced ? undefined : { rotateY: tilt, y: drift }} aria-hidden="true">
      <AnimatePresence initial={false}>
        <motion.div className="release" key={id}
          initial={{ x: '24%', rotate: 8, opacity: 0 }} animate={{ x: 0, rotate: 0, opacity: 1 }}
          exit={{ x: '-24%', rotate: -12, opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}>
          <div className="disc-pocket">
            <div className="vinyl" style={{ animationDuration: `${480 / song.bpm}s` }}>
              <Cover id={id} />
            </div>
          </div>
          <div className="jacket"><Cover id={id} /></div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
    <div className="feature-copy" key={id} aria-live="polite">
      <h2 className={song.title.length > 15 ? 'long-title' : undefined}>{song.title}</h2>
      <p>{catalog.artists[song.artistId].name} <span>·</span> {catalog.genres[song.genreId]} <span>·</span> {song.bpm} BPM</p>
      <div className="actions">
        <Button variant="contained" startIcon={<Action fill="currentColor" size={17} />}
          onClick={() => player.select(id, ids)}>{playing ? 'Pause' : 'Play now'}</Button>
        <Favorite id={id} />
      </div>
    </div>
    {ids.length > 1 && <div className="carousel">
      <IconButton aria-label="Previous pick" onClick={() => change((index - 1 + ids.length) % ids.length)}>
        <ChevronLeft />
      </IconButton>
      <span aria-label={`Pick ${index % ids.length + 1} of ${ids.length}`} className="indicators">
        {ids.map(item => <i key={item} data-current={item === id} />)}
      </span>
      <IconButton aria-label="Next pick" onClick={() => change((index + 1) % ids.length)}>
        <ChevronRight />
      </IconButton>
    </div>}
  </section>
}

export function Home() {
  const ids = useLoaderData<string[]>()
  const [expanded, expand] = useState(false)
  const { history } = usePlayer()
  const split = ids.length > 6 ? 3 : 1
  return <>
    <h1>Made for you</h1>
    {ids.length ? <Spotlight ids={ids.slice(0, split)} /> :
      <p className="empty">No new picks. <Link to="/library">Revisit your favorites</Link></p>}
    {ids.length > split && <section>
      <div className="section-head">
        <h2>Recommended songs</h2>
        {ids.length > split + 6 && <button className="text-link" onClick={() => expand(!expanded)}
          aria-expanded={expanded}>{expanded ? 'Show less' : 'Show all'} <ArrowRight size={16} /></button>}
      </div>
      <SongCards ids={ids.slice(split, expanded ? undefined : split + 6)} />
    </section>}
    <section>
      <div className="section-head"><h2>Discover by activity</h2>
        <Link className="text-link" to="/activities">Explore <ArrowRight size={16} /></Link>
      </div>
      <ActivityCards />
    </section>
    {history.length > 0 && <section><h2>Recently played</h2><SongList ids={history.slice(0, 4)} /></section>}
  </>
}

function ActivityCards() {
  const { catalog } = useSession()
  return <div className="activities">{catalog.activities.map(activity => {
    const Icon = symbols.get(activity.id) ?? Footprints
    return <Link to={`/activities/${activity.id}`} key={activity.id}>
      <span className="landscape" style={{ backgroundImage: `url(${backdrop(activity.id)})` }} />
      <Icon size={27} />
      <div><strong>{activity.name}</strong>
        {activity.bpm && <small>{activity.bpm.join('–')} BPM</small>}</div>
      <ArrowRight className="arrow" />
    </Link>
  })}</div>
}

export function Discover() {
  return <div className="discover">
    <h1>Discover by activity</h1>
    <p className="intro">Choose what you’re doing to find songs that fit your pace.</p>
    <ActivityCards />
  </div>
}

export function activityLoader({ params }: LoaderFunctionArgs) {
  return music.activitySongs(params.id ?? '')
}

export function Activity() {
  const { id } = useParams()
  const ids = useLoaderData<string[]>()
  const { catalog } = useSession()
  const activity = catalog.activities.find(item => item.id === id)
  const player = usePlayer()
  if (!activity) return <Link to="/activities">Choose another activity</Link>
  const current = ids.length === player.queue.length && ids.every((id, index) => id === player.queue[index])
  const playing = current && player.playing
  const Action = playing ? Pause : Play
  return <>
    <Link className="text-link back" to="/activities"><ChevronLeft size={18} /> All activities</Link>
    <section className="spotlight" style={{ backgroundImage: `url(${backdrop(activity.id)})` }}>
      <div className="feature-copy">
        <h1>{activity.name}</h1><p>{activity.description}</p>
        {!!ids.length && <Button variant="contained" startIcon={<Action fill="currentColor" size={16} />}
          onClick={() => current ? player.select(player.id, ids) : player.play(ids[0], ids)}>
          {playing ? 'Pause' : 'Play mix'}
        </Button>}
      </div>
    </section>
    <section>
      <div className="section-head"><h2>{ids.length} songs</h2>
        {activity.bpm && <strong>{activity.bpm.join('–')} BPM</strong>}
      </div>
      <SongList ids={ids} />
    </section>
  </>
}
