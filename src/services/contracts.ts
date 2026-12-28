export interface Song {
  id: string
  title: string
  artistId: string
  genreId: string
  bpm: number
  views: number
  likes: number
}

export interface Artist {
  id: string
  name: string
  genreIds: string[]
}

export interface Activity {
  id: string
  name: string
  description: string
  bpm?: [number, number]
}

export interface Profile {
  age: number
  genreIds: string[]
  artistIds: string[]
  favoriteIds: string[]
}

export interface Catalog {
  songs: Record<string, Song>
  artists: Record<string, Artist>
  genres: Record<string, string>
  activities: Activity[]
}

export interface Session {
  catalog: Catalog
  profile: Profile
}

export interface SearchResults {
  matches: string[]
  related: string[]
}

export interface MusicService {
  load(): Promise<Session>
  saveProfile(profile: Profile): Promise<Session>
  setFavorite(id: string, selected: boolean): Promise<Session>
  ageRange(age: number): Promise<[number, number]>
  offerSongs(genreIds: string[], artistIds: string[]): Promise<string[]>
  matchGenres(profile: Profile): Promise<string[]>
  recommend(profile: Profile, ageRange: [number, number]): Promise<string[]>
  activitySongs(activityId: string): Promise<string[]>
  search(query: string): Promise<SearchResults>
}
