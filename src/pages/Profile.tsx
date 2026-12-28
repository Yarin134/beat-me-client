import { useEffect, useState } from 'react'
import { Alert, Button, Chip, LinearProgress, Skeleton, TextField } from '@mui/material'
import { ArrowRight, Check, Heart, Music2 } from 'lucide-react'
import { Link, redirect, useFetcher, type ActionFunctionArgs, type LoaderFunctionArgs } from 'react-router-dom'
import { useSession } from '../data'
import { music } from '../services'
import type { Profile } from '../services/contracts'
import { Cover } from '../components/Songs'

const steps = ['Welcome to Beat Me', 'How old are you?', 'Pick your genres', 'Choose your artists', 'Save favorite songs', 'Your music taste']

export async function profileAction({ request }: ActionFunctionArgs) {
  const draft: Profile = await request.json()
  try {
    await music.saveProfile(draft)
    return redirect('/?saved=1')
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Could not save preferences.' }
  }
}

export async function offerLoader({ request }: LoaderFunctionArgs) {
  const params = new URL(request.url).searchParams
  try {
    return { ids: await music.offerSongs(params.getAll('genre'), params.getAll('artist')) }
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Could not load song suggestions.' }
  }
}

export function Artists({ ids, toggle }: { ids: string[]; toggle?: (id: string) => void }) {
  const { catalog } = useSession()
  const [filter, setFilter] = useState('')
  const artists = Object.values(catalog.artists).filter(artist =>
    toggle ? !filter || artist.genreIds.includes(filter) : ids.includes(artist.id))
  return <>
    {toggle && <select aria-label="Filter artists by genre" value={filter} onChange={event => setFilter(event.target.value)}>
      <option value="">All genres</option>
      {Object.entries(catalog.genres).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>}
    <div className="artists">
      {artists.map(artist => {
        const sample = Object.values(catalog.songs).find(song => song.artistId === artist.id)
        const label = <>{sample && <Cover id={sample.id} />}<span>{artist.name}</span></>
        return toggle ? <button type="button" key={artist.id} aria-pressed={ids.includes(artist.id)}
          onClick={() => toggle(artist.id)}>{label}{ids.includes(artist.id) && <Check size={16} />}</button> :
          <div key={artist.id}>{label}</div>
      })}
    </div>
    {!artists.length && <p>No artists selected yet.</p>}
  </>
}

function SongPicker({ draft, toggle, onboarding }: {
  draft: Profile; toggle: (id: string) => void; onboarding: boolean
}) {
  const { catalog } = useSession()
  const { load, data, state } = useFetcher<typeof offerLoader>()
  const [filter, setFilter] = useState('')
  const [all, setAll] = useState(!onboarding)
  const params = new URLSearchParams()
  draft.genreIds.forEach(id => params.append('genre', id))
  draft.artistIds.forEach(id => params.append('artist', id))
  const url = `/offers?${params}`
  useEffect(() => { if (!all) load(url) }, [load, all, url])
  const ids = all ? Object.keys(catalog.songs) : [...new Set([...(data?.ids ?? []), ...draft.favoriteIds])]
  const filtered = ids.filter(id => catalog.songs[id].title.toLowerCase().includes(filter.toLowerCase()))
  return <>
    <div className="filters">
      <input aria-label="Filter song choices" placeholder="Filter songs" value={filter} onChange={event => setFilter(event.target.value)} />
      <Button type="button" onClick={() => setAll(!all)}>{all ? 'Show suggestions' : 'All songs'}</Button>
    </div>
    {!all && (!data || state !== 'idle') ? <Skeleton variant="rounded" height={140} aria-label="Loading suggestions" /> :
      !all && data?.error ? <Alert severity="error" action={<Button onClick={() => load(url)}>Retry</Button>}>{data.error}</Alert> :
      <div className="pick-songs">
        {filtered.map(id => {
          const selected = draft.favoriteIds.includes(id)
          const song = catalog.songs[id]
          return <button type="button" key={id} aria-pressed={selected} onClick={() => toggle(id)}>
            <Cover id={id} />
            <span className="track-text"><strong>{song.title}</strong><small>{catalog.artists[song.artistId].name}</small></span>
            <Heart size={18} fill={selected ? 'currentColor' : 'none'} />
          </button>
        })}
        {!filtered.length && <p>No songs found. Try all songs or another title.</p>}
      </div>}
  </>
}

export function Preferences({ onboarding = false }: { onboarding?: boolean }) {
  const { profile, catalog } = useSession()
  const [draft, setDraft] = useState<Profile>(() => onboarding ?
    { age: 0, genreIds: [], artistIds: [], favoriteIds: [] } : profile)
  const [step, setStep] = useState(0)
  const [validation, warn] = useState('')
  const request = useFetcher<typeof profileAction>()
  const busy = request.state !== 'idle'
  const show = (number: number) => !onboarding || step === number
  const toggle = (key: 'artistIds' | 'genreIds' | 'favoriteIds') => (id: string) => {
    const ids = draft[key]
    setDraft({ ...draft, [key]: ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id] })
    warn('')
  }
  function go(next: number) {
    warn('')
    setStep(next)
    window.scrollTo(0, 0)
    document.querySelector('h1')?.focus()
  }
  function next() {
    if (busy) return
    if (show(1) && (!Number.isInteger(draft.age) || draft.age < 8 || draft.age > 99)) {
      warn('Enter a whole number from 8 to 99.')
      document.getElementById('age')?.focus()
    } else if (show(2) && !draft.genreIds.length) {
      warn('Choose at least one genre.')
      document.getElementById('genres')?.scrollIntoView({ block: 'center' })
    } else if (onboarding && step < steps.length - 1) go(step + 1)
    else request.submit({ ...draft }, { method: 'post', action: '/preferences', encType: 'application/json' })
  }
  return <div className={onboarding ? 'wizard' : 'settings'}>
    {onboarding && <>
      <p>Step {step + 1} of {steps.length}</p>
      <LinearProgress variant="determinate" aria-label="Onboarding progress" value={(step + 1) / steps.length * 100} />
    </>}
    <h1 tabIndex={-1}>{onboarding ? steps[step] : 'Preferences'}</h1>
    {onboarding && step === 0 && <div className="welcome">
      <Music2 size={42} />
      <h2>Build a mix around your taste.</h2>
      <p>Start fresh with your genres, artists and songs. Finishing replaces the preferences and favorites saved on this device.</p>
    </div>}
    {show(1) && <section>
      <TextField id="age" label="Age" type="number" value={draft.age || ''} helperText="Ages 8–99"
        slotProps={{ htmlInput: { min: 8, max: 99, step: 1 } }}
        onChange={event => { setDraft({ ...draft, age: Number(event.target.value) }); warn('') }}
        onKeyDown={event => { if (event.key === 'Enter') next() }} />
    </section>}
    {show(2) && <section id="genres">
      {!onboarding && <h2>Favorite genres</h2>}
      <p>Pick at least one genre.</p>
      <div className="chips">{Object.entries(catalog.genres).map(([id, label]) => {
        const selected = draft.genreIds.includes(id)
        return <Chip label={label} key={id} aria-pressed={selected}
          color={selected ? 'primary' : 'default'} onClick={() => toggle('genreIds')(id)} />
      })}</div>
    </section>}
    {show(3) && <section>
      <h2>Favorite artists ({draft.artistIds.length})</h2>
      <Artists ids={draft.artistIds} toggle={toggle('artistIds')} />
    </section>}
    {show(4) && <section>
      <h2>Favorite songs ({draft.favoriteIds.length})</h2>
      <SongPicker draft={draft} toggle={toggle('favoriteIds')} onboarding={onboarding} />
    </section>}
    {onboarding && step === 5 && <section>
      <p>Age {draft.age} · {draft.genreIds.map(id => catalog.genres[id]).join(', ')}</p>
      <p>{draft.artistIds.length} favorite artists · {draft.favoriteIds.length} favorite songs</p>
      <SongSummary ids={draft.favoriteIds} />
    </section>}
    <div className="save-bar">
      {(validation || request.data?.error) && <Alert severity="error">{validation || request.data?.error}</Alert>}
      <div className="section-head">
        {onboarding && step > 0 ? <Button disabled={busy} onClick={() => go(step - 1)}>Back</Button> :
          <Link to="/" className="text-link">Cancel</Link>}
        <Button disabled={busy} variant="contained" endIcon={<ArrowRight size={18} />} onClick={next}>
          {busy ? 'Saving…' : !onboarding ? 'Save preferences' : step === 0 ? 'Get started' : step === 5 ? 'Finish setup' : 'Continue'}
        </Button>
      </div>
    </div>
  </div>
}

function SongSummary({ ids }: { ids: string[] }) {
  const { catalog } = useSession()
  return <div className="chips">{ids.map(id => <Chip key={id} label={catalog.songs[id].title} />)}</div>
}
