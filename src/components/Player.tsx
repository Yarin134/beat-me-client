import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material'
import { ListMusic, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX, X } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useSession } from '../data'
import { duration, time } from '../art'
import { Cover, Favorite } from './Songs'

interface Playback {
  id: string
  playing: boolean
  queue: string[]
  history: string[]
  select: (id: string, queue: string[]) => void
  play: (id: string, queue: string[]) => void
}

const PlaybackContext = createContext<Playback | null>(null)

export function usePlayer() {
  const state = useContext(PlaybackContext)
  if (!state) throw new Error('Player not mounted.')
  return state
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { catalog } = useSession()
  const [queue, setQueue] = useState(() => Object.keys(catalog.songs).sort((a, b) =>
    catalog.songs[b].views - catalog.songs[a].views))
  const [id, setId] = useState(queue[0])
  const [history, setHistory] = useState<string[]>([])
  const [playing, setPlaying] = useState(false)

  function play(next: string, list: string[]) {
    setQueue(list)
    setId(next)
    setPlaying(true)
    setHistory(previous => [next, ...previous.filter(item => item !== next)].slice(0, 20))
  }

  function select(next: string, list: string[]) {
    if (next === id && playing) setPlaying(false)
    else play(next, list)
  }

  return <PlaybackContext.Provider value={{ queue, id, playing, select, play, history }}>
    {children}
    <Player />
  </PlaybackContext.Provider>
}

function Player() {
  const { catalog } = useSession()
  const { id, queue, select, playing } = usePlayer()
  const { pathname } = useLocation()
  const [open, show] = useState(false)
  const [volume, setVolume] = useState(65)
  const index = queue.indexOf(id)
  const song = catalog.songs[id]
  const editing = ['/preferences', '/onboarding'].includes(pathname)
  const toggle = () => select(id, queue)

  return <footer className="player" aria-label="Simulated player">
    <div className="playing">
      <Cover id={id} key={id} />
      <div className="track-text">
        <strong>
          {playing && <span className="meter" aria-hidden="true" style={{ animationDuration: `${60 / song.bpm}s` }}>
            <i /><i /><i /><i /><i />
          </span>}
          {song.title}
        </strong>
        <small><span>{catalog.artists[song.artistId].name} ·</span> Simulated</small>
      </div>
      {!editing && <Favorite id={id} />}
    </div>
    <div className="transport">
      <div className="controls">
        <IconButton aria-label="Previous song" disabled={!index} onClick={() => select(queue[index - 1], queue)}>
          <SkipBack size={18} fill="currentColor" />
        </IconButton>
        <IconButton className="play" aria-label={playing ? 'Pause' : 'Play'} onClick={toggle}>
          {playing ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
        </IconButton>
        <IconButton aria-label="Next song" disabled={index === queue.length - 1}
          onClick={() => select(queue[index + 1], queue)}><SkipForward size={18} fill="currentColor" /></IconButton>
      </div>
      <Progress key={id} />
    </div>
    <div className="tools">
      <IconButton aria-label="Open queue" onClick={() => show(true)}><ListMusic size={21} /></IconButton>
      <IconButton className="volume" aria-label={volume ? 'Mute' : 'Unmute'}
        onClick={() => setVolume(volume ? 0 : 65)}>{volume ? <Volume2 size={19} /> : <VolumeX size={19} />}</IconButton>
      <input className="volume" type="range" aria-label="Simulated volume" value={volume}
        onChange={event => setVolume(event.target.valueAsNumber)} />
    </div>
    <Dialog fullWidth maxWidth="xs" open={open} onClose={() => show(false)} aria-labelledby="queue-title">
      <DialogTitle id="queue-title" className="section-head">Play queue
        <IconButton aria-label="Close queue" onClick={() => show(false)}><X /></IconButton>
      </DialogTitle>
      <DialogContent>
        {queue.map(item => <button className="queue-item" key={item} aria-current={item === id}
          onClick={() => { select(item, queue); show(false) }}>
          <Cover id={item} />{catalog.songs[item].title}
          {item === id && playing ? <Pause size={16} /> : <Play size={16} />}
        </button>)}
      </DialogContent>
    </Dialog>
  </footer>
}

function Progress() {
  const { id, queue, playing, select } = usePlayer()
  const [seconds, seek] = useState(0)
  const length = duration(id)
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => seek(value => value + 1), 1000)
    return () => clearInterval(timer)
  }, [playing])
  useEffect(() => {
    if (!playing || seconds < length) return
    seek(0)
    select(queue[queue.indexOf(id) + 1] ?? id, queue)
  }, [playing, seconds, length, id, queue, select])
  return <div className="progress">
    <span>{time(seconds)}</span>
    <div className="wave-seek">
      <svg viewBox="0 0 480 24" preserveAspectRatio="none" aria-hidden="true">
        {Array.from({ length: 96 }, (_, i) => {
          const peak = 2 + Math.abs(Math.sin(i * 0.21 + id.length) * Math.cos(i * 3.7)) * 8
          return <path key={i} d={`M${i * 5 + 2} ${12 - peak}v${peak * 2}`}
            stroke={i / 96 < seconds / length ? 'var(--accent)' : 'currentColor'} />
        })}
      </svg>
      <span className="playhead" aria-hidden="true" style={{ left: `${seconds / length * 100}%` }} />
      <input type="range" aria-label="Song position" min={0} max={length} value={seconds}
        aria-valuetext={time(seconds)} onChange={event => seek(event.target.valueAsNumber)} />
    </div>
    <span>{time(length)}</span>
  </div>
}
