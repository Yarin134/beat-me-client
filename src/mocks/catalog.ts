import type { Activity, Artist, Catalog, Profile, Song } from '../services/contracts.ts'

const genres = {
  electronic: 'Electronic', dramatic: 'Dramatic', cooling: 'Cooling', pop: 'Pop',
  indie: 'Indie', rock: 'Rock', soul: 'Soul', acoustic: 'Acoustic',
}

const names = {
  m83: 'M83', tame_impala: 'Tame Impala', coldplay: 'Coldplay', weeknd: 'The Weeknd',
  imagine_dragons: 'Imagine Dragons', passenger: 'Passenger', adele: 'Adele',
  bon_iver: 'Bon Iver', dua_lipa: 'Dua Lipa', daft_punk: 'Daft Punk',
  hozier: 'Hozier', lorde: 'Lorde', fleetwood_mac: 'Fleetwood Mac',
  frank_ocean: 'Frank Ocean', odesza: 'ODESZA', arctic_monkeys: 'Arctic Monkeys',
  florence: 'Florence + The Machine', killers: 'The Killers', mumford: 'Mumford & Sons',
  the_1975: 'The 1975',
}

type Track = [string, string, keyof typeof names, keyof typeof genres, number, number, number]

const tracks: Track[] = [
  ['midnight_city', 'Midnight City', 'm83', 'electronic', 105, 512400, 9342],
  ['the_less', 'The Less I Know the Better', 'tame_impala', 'indie', 117, 802204, 12480],
  ['yellow', 'Yellow', 'coldplay', 'rock', 87, 951070, 17561],
  ['blinding_lights', 'Blinding Lights', 'weeknd', 'pop', 171, 1405230, 29236],
  ['believer', 'Believer', 'imagine_dragons', 'dramatic', 125, 827000, 16028],
  ['a_moment_apart', 'A Moment Apart', 'odesza', 'electronic', 90, 210500, 5826],
  ['let_her_go', 'Let Her Go', 'passenger', 'cooling', 75, 654790, 14421],
  ['dreams', 'Dreams', 'fleetwood_mac', 'indie', 120, 523890, 9801],
  ['starboy', 'Starboy', 'weeknd', 'soul', 93, 621500, 15986],
  ['skyfall', 'Skyfall', 'adele', 'dramatic', 76, 550807, 9703],
  ['instant_crush', 'Instant Crush', 'daft_punk', 'electronic', 110, 412540, 8561],
  ['holocene', 'Holocene', 'bon_iver', 'acoustic', 74, 102400, 3650],
  ['do_i_wanna_know', 'Do I Wanna Know?', 'arctic_monkeys', 'rock', 85, 714800, 12490],
  ['demons', 'Demons', 'imagine_dragons', 'dramatic', 90, 592002, 13404],
  ['levitating', 'Levitating', 'dua_lipa', 'pop', 103, 705200, 9503],
  ['pink_white', 'Pink + White', 'frank_ocean', 'soul', 160, 221503, 7403],
  ['runaway', 'Runaway', 'passenger', 'acoustic', 86, 45002, 1800],
  ['wait', 'Wait', 'm83', 'cooling', 63, 193000, 4901],
  ['let_it_happen', 'Let It Happen', 'tame_impala', 'electronic', 125, 360020, 8402],
  ['a_sky_full', 'A Sky Full of Stars', 'coldplay', 'pop', 125, 604000, 15433],
  ['take_me', 'Take Me to Church', 'hozier', 'soul', 129, 572401, 8703],
  ['beautiful_birds', 'Beautiful Birds', 'passenger', 'acoustic', 70, 24120, 852],
  ['royals', 'Royals', 'lorde', 'pop', 85, 710023, 14252],
  ['green_light', 'Green Light', 'lorde', 'indie', 129, 250340, 5868],
  ['get_lucky', 'Get Lucky', 'daft_punk', 'electronic', 116, 802344, 21890],
  ['hello', 'Hello', 'adele', 'soul', 79, 959000, 18762],
  ['below', 'Below My Feet', 'mumford', 'cooling', 72, 121400, 6102],
  ['nights', 'Nights', 'frank_ocean', 'soul', 90, 356700, 6028],
  ['run', 'Run', 'hozier', 'indie', 156, 113440, 4021],
  ['run_for_cover', 'Run for Cover', 'killers', 'rock', 162, 119888, 3245],
  ['dog_days', 'Dog Days Are Over', 'florence', 'indie', 150, 557200, 9324],
  ['fix_you', 'Fix You', 'coldplay', 'cooling', 69, 629180, 16401],
  ['505', '505', 'arctic_monkeys', 'indie', 140, 413580, 8056],
  ['dont_start', "Don't Start Now", 'dua_lipa', 'pop', 124, 402078, 9204],
  ['the_chain', 'The Chain', 'fleetwood_mac', 'rock', 152, 533402, 9078],
  ['sun_models', 'Sun Models', 'odesza', 'electronic', 120, 180210, 4935],
  ['skinny_love', 'Skinny Love', 'bon_iver', 'acoustic', 76, 178044, 5030],
  ['work_song', 'Work Song', 'hozier', 'acoustic', 62, 289790, 7645],
  ['somebody_else', 'Somebody Else', 'the_1975', 'indie', 101, 342119, 6922],
  ['save_your_tears', 'Save Your Tears', 'weeknd', 'pop', 118, 837030, 13984],
]

export const activities: Activity[] = [
  { id: 'running', name: 'Running', bpm: [140, 180], description: 'Fast beats to keep your stride steady through the last mile.' },
  { id: 'driving', name: 'Driving', bpm: [100, 135], description: 'Windows down, a clear road and a rolling rhythm.' },
  { id: 'resting', name: 'Resting', bpm: [60, 79], description: 'Gentle tempos for slowing down at the end of the day.' },
  { id: 'studying', name: 'Studying', bpm: [80, 100], description: 'An even pulse for settling into your next study session.' },
]

const songs: Record<string, Song> = {}
const artists: Record<string, Artist> = {}
for (const [id, title, artistId, genreId, bpm, views, likes] of tracks) {
  songs[id] = { id, title, artistId, genreId, bpm, views, likes }
  const artist = artists[artistId] ??= { id: artistId, name: names[artistId], genreIds: [] }
  if (!artist.genreIds.includes(genreId)) artist.genreIds.push(genreId)
}

export const catalog: Catalog = { songs, artists, genres, activities }
// Object key iteration would put numeric-looking IDs such as "505" first.
export const orderedSongs = tracks.map(([id]) => songs[id])
export const demo: Profile = {
  age: 24,
  genreIds: ['electronic', 'indie', 'pop', 'dramatic'],
  artistIds: ['m83', 'tame_impala', 'coldplay'],
  favoriteIds: ['yellow', 'demons', 'dreams', 'starboy'],
}
