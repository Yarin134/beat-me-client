import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createBrowserRouter, Link, NavLink, Outlet, RouterProvider, useLocation, useNavigate,
  useNavigation, useRouteError, useSearchParams,
} from 'react-router-dom'
import { Alert, Button, createTheme, Skeleton, Snackbar, ThemeProvider } from '@mui/material'
import { AudioLines, Compass, House, LibraryBig, Search as Magnifier, SlidersHorizontal, Sparkles } from 'lucide-react'
import { PlayerProvider } from './components/Player'
import { music } from './services'
import { homeLoader, likeAction, useLike } from './data'
import { Activity, activityLoader, Discover, Home } from './pages/Discover'
import { Search, searchLoader } from './pages/Search'
import '@fontsource-variable/manrope'
import '@fontsource/barlow-condensed/latin-800-italic.css'
import './style.css'

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#ff946b', contrastText: '#1d1118' },
    background: { default: '#100e16', paper: '#211c2b' },
    text: { primary: '#fff9f6', secondary: '#bcb6c9' },
  },
  typography: { fontFamily: '"Manrope Variable", sans-serif', button: { fontWeight: 800, textTransform: 'none' } },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { borderRadius: 28, padding: '10px 20px' } } },
    MuiIconButton: { defaultProps: { color: 'inherit' } },
  },
})

const links = [
  { to: '/', label: 'Home', icon: House }, { to: '/search', label: 'Search', icon: Magnifier },
  { to: '/activities', label: 'Discover', icon: Compass }, { to: '/library', label: 'My library', icon: LibraryBig },
  { to: '/preferences', label: 'Preferences', icon: SlidersHorizontal },
]

function Layout() {
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const [notice, setNotice] = useState(false)
  const navigation = useNavigation()
  const navigate = useNavigate()
  const like = useLike()
  const [dismissed, dismiss] = useState<typeof like.data>()
  useEffect(() => {
    if (params.has('saved')) {
      setNotice(true)
      navigate('/', { replace: true })
    }
  }, [navigate, params])
  useEffect(() => {
    window.scrollTo(0, 0)
    if (pathname !== '/search') document.getElementById('main')?.focus({ preventScroll: true })
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (pathname === '/search') document.getElementById('song-search')?.focus()
        else navigate('/search')
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [navigate, pathname])
  const target = navigation.location?.pathname
  return <PlayerProvider>
    <a className="skip" href="#main">Skip to music</a>
    <aside>
      <Link className="brand" to="/"><img alt="" src="/beat.svg" />Beat Me</Link>
      <nav aria-label="Main">
        {links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to}><Icon size={20} />{label}</NavLink>)}
      </nav>
      <Link className="setup" to="/onboarding"><Sparkles size={21} />Set up your taste</Link>
    </aside>
    <div className="workspace">
      <header>
        <Link className="brand" to="/"><img alt="" src="/beat.svg" />Beat Me</Link>
        <Link className="quick-search" to="/search"><Magnifier size={18} />Search songs<kbd>Ctrl K</kbd></Link>
        <Link className="setup" to="/onboarding"><Sparkles size={18} />Taste setup</Link>
        <Link to="/preferences" className="account" aria-label="Demo profile preferences">
          <span>Demo profile</span><AudioLines size={20} />
        </Link>
      </header>
      <main id="main" tabIndex={-1} key={pathname}>
        {target && target !== pathname && navigation.state === 'loading' ?
          <div aria-label="Loading page" role="status">
            <Skeleton width="38%" height={65} />
            {target === '/preferences' ? <div className="artists">{links.map(link =>
              <Skeleton key={link.to} variant="circular" width={62} height={62} />)}</div> :
              <Skeleton variant="rounded" height={245} />}
            <div className={target === '/activities' ? 'activities' : 'cards'}>
              {links.map(link => <Skeleton key={link.to} variant="rounded" height={158} />)}
            </div>
          </div> : <Outlet />}
      </main>
    </div>
    <Snackbar open={notice} autoHideDuration={4000} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      onClose={() => setNotice(false)}>
      <Alert severity="success">Preferences saved on this device.</Alert>
    </Snackbar>
    <Snackbar open={!!like.data?.error && like.data !== dismissed} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
      <Alert severity="error" onClose={() => dismiss(like.data)}>Favorite not saved. {like.data?.error}</Alert>
    </Snackbar>
  </PlayerProvider>
}

function LoadError() {
  const error = useRouteError()
  return <div className="empty">
    <Alert severity="error">Unable to load music. {error instanceof Error && error.message}</Alert>
    <Button onClick={() => window.location.reload()}>Retry</Button><Link to="/">Home</Link>
  </div>
}

const router = createBrowserRouter([{
  id: 'app', path: '/', loader: music.load, Component: Layout, ErrorBoundary: LoadError,
  shouldRevalidate: ({ formMethod }) => !!formMethod,
  hydrateFallbackElement: <div className="startup" role="status" aria-label="Loading music">
    <Skeleton width={260} height={70} />
    <Skeleton variant="rounded" height={285} />
    <div className="cards">{links.map(item => <Skeleton key={item.to} variant="rounded" height={172} />)}</div>
  </div>,
  children: [
    { index: true, Component: Home, loader: homeLoader,
      shouldRevalidate: ({ formAction }) => formAction === '/preferences' },
    { path: 'search', Component: Search },
    { path: 'results', loader: searchLoader, shouldRevalidate: () => false },
    { path: 'activities', Component: Discover },
    { path: 'activities/:id', loader: activityLoader, Component: Activity, ErrorBoundary: LoadError,
      shouldRevalidate: ({ currentParams, nextParams }) => currentParams.id !== nextParams.id },
    { path: 'library', lazy: async () => ({ Component: (await import('./pages/Library')).Library }) },
    { path: 'onboarding', lazy: async () => {
      const { Preferences } = await import('./pages/Profile')
      return { element: <Preferences key="onboarding" onboarding /> }
    } },
    { path: 'preferences', lazy: async () => {
      const { Preferences, profileAction } = await import('./pages/Profile')
      return { element: <Preferences key="preferences" />, action: profileAction }
    } },
    { path: 'favorite', action: likeAction },
    { path: 'offers', lazy: async () => ({ loader: (await import('./pages/Profile')).offerLoader }) },
    { path: '*', element: <div className="empty"><h1>Page not found</h1><Link to="/">Go home</Link></div> },
  ],
}])

const root = createRoot(document.getElementById('root')!)
root.render(
  <StrictMode><ThemeProvider theme={theme}><RouterProvider router={router} /></ThemeProvider></StrictMode>,
)

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    root.unmount()
    router.dispose()
  })
}
