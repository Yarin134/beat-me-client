import { useEffect, useState } from 'react'
import { Alert, Button, IconButton, Skeleton } from '@mui/material'
import { Search as SearchIcon, X } from 'lucide-react'
import { useFetcher, type LoaderFunctionArgs } from 'react-router-dom'
import { music } from '../services'
import { SongCards, SongList } from '../components/Songs'
import { useSession } from '../data'

export async function searchLoader({ request }: LoaderFunctionArgs) {
  const query = new URL(request.url).searchParams.get('q') ?? ''
  try {
    return { query, results: await music.search(query) }
  } catch (error) {
    return { query, error: error instanceof Error ? error.message : 'Search failed.' }
  }
}

export function Search() {
  const { catalog } = useSession()
  const [value, setValue] = useState('')
  const query = value.trim().toLowerCase()
  const { data, load, state } = useFetcher<typeof searchLoader>()
  const url = `/results?q=${encodeURIComponent(query)}`
  useEffect(() => {
    if (!query) return
    const timer = setTimeout(() => load(url), 300)
    return () => clearTimeout(timer)
  }, [load, query, url])
  const popular = Object.values(catalog.songs).sort((a, b) => b.views - a.views).slice(0, 6)
  return <>
    <h1>Song search</h1>
    <div className="search-box">
      <SearchIcon />
      <input id="song-search" autoFocus placeholder="Type the start of a song title" aria-label="Search song titles"
        value={value} onChange={event => setValue(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Escape') setValue('')
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            document.querySelector<HTMLButtonElement>('.results li button')?.focus()
          }
        }} />
      {value && <IconButton aria-label="Clear search" onClick={() => {
        setValue(''); document.getElementById('song-search')?.focus()
      }}><X size={20} /></IconButton>}
    </div>
    <section className="results" aria-live="polite">
      {!query ? <><h2>Popular songs</h2><SongCards ids={popular.map(song => song.id)} /></> :
        data?.query !== query || state !== 'idle' ?
          <div role="status" aria-label="Searching songs">{[1, 2, 3].map(item =>
            <div className="loading-row" key={item}><Skeleton variant="rounded" width={48} height={48} />
              <Skeleton width="40%" /><Skeleton width="15%" /></div>)}</div> :
        data.results ? <SearchMatches {...data.results} query={query} /> :
          <Alert severity="error" action={<Button onClick={() => load(url)}>Retry</Button>}>{data.error}</Alert>}
    </section>
  </>
}

function SearchMatches({ matches, related, query }: { matches: string[]; related: string[]; query: string }) {
  if (!matches.length) return <div className="empty">
    <h2>No titles start with “{query}”</h2><p>Try fewer letters, like “bel” or “run”.</p>
  </div>
  return <>
    <h2>Title matches ({matches.length})</h2>
    <SongList ids={matches} prefix={query} />
    {!!related.length && <section><h2>Related songs</h2><SongCards ids={related} /></section>}
  </>
}
