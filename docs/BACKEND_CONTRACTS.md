# Beat Me: Python handoff for Shaked

No HTTP APIs have been implemented. **Planned** means a Python function described in the assignment, not a verified implementation. **Proposed** means new behavior requiring approval. **Open** flags an unresolved decision. Frontend methods are asynchronous (`Promise<T>`); examples show resolved data. The adapter in `src/services/index.ts` currently selects the mock. Replace that selection, not the pages, for integration.

## Data and failure rules

- IDs are opaque strings (`Id`); `Ids` means `string[]`. Preserve case, uniqueness, order and identity, including `"505"`. **Open:** if Python uses integers or numeric genre constants, supply an explicit reversible mapping for each namespace. Never use sorted positions as IDs.
- `Song = {id:string,title:string,artistId:string,genreId:string,bpm:number,views:number,likes:number}`. Adapt Python `[id,title,artist_id,genre_id,bpm,views,likes]` at the boundary. BPM must be positive, counters non-negative integers. Album art, durations and illustrations are frontend-only; release years are **not** assumed.
- `Artist = {id:string,name:string,genreIds:Ids}`. Resolve `artists[id]=[name,song_ids]` and `genres[id]=[label,song_ids]` against the song catalog. A singer can have several genres. Reject inconsistent memberships, missing links, unknown IDs, duplicates and malformed rows.
- `Profile = {age:number,genreIds:Ids,artistIds:Ids,favoriteIds:Ids}`. The UI requires integer age 8–99, at least one genre and unique known IDs. Empty artists/favorites are allowed. `Session = {catalog:Catalog,profile:Profile}`. Writes return the updated session to the mock client; a future adapter may merge an acknowledged delta with its cached catalog.
- For all operations reject invalid input, unavailable data, storage or transport failures. Suggested transport mapping: `400` invalid input, `404` unknown ID, `409` conflict, `503` unavailable, body `{"message":"Unknown song"}`. Reject the Promise with a display-safe error. Empty lists are valid successes, not substitutes for errors. Use atomic writes and stable per-listener identity before enabling multiple users.

## 1. Bootstrap and catalog (proposed)

`load() -> Session` maps to proposed `load_session(user_id: str)` using the catalog, artist/genre maps, activity definitions and persisted user state. The mock has one implicit user; real identity and persistence are open. Run sorting and optional activity preparation at startup. Include the artist mapping below. Example request `{}` and abbreviated, internally consistent response:

```json
{
  "catalog": {
    "songs": {"believer":{"id":"believer","title":"Believer","artistId":"imagine_dragons","genreId":"dramatic","bpm":125,"views":827000,"likes":16028}},
    "artists": {"imagine_dragons":{"id":"imagine_dragons","name":"Imagine Dragons","genreIds":["dramatic"]}},
    "genres": {"dramatic":"Dramatic"},
    "activities": [{"id":"driving","name":"Driving","description":"Music for the road","bpm":[100,135]}]
  },
  "profile": {"age":27,"genreIds":["dramatic"],"artistIds":["imagine_dragons"],"favoriteIds":[]}
}
```

`Catalog` contains the four fields above: three ID-keyed maps and `Activity[]`. An activity's optional `bpm` is a pair of ascending inclusive numeric bounds. Reject missing profiles or corrupt catalogs; decide separately how a new listener is identified. A temporary demo profile is only for mock mode.

## 2. Preferences (planned + open)

`saveProfile(profile: Profile) -> Session` calls planned `save_user_info(age: int, genres_list: list, singers_list: list) -> list`. Example request `{"age":27,"genreIds":["dramatic"],"artistIds":["imagine_dragons"],"favoriteIds":["believer"]}`. Existing function output is expected to resemble `[27,["dramatic"],["imagine_dragons"]]`; confirm nesting. **It does not accept favorites or persist users.**

Proposed extension: `save_user_info(age, genres_list, singers_list, favorite_song_ids=None)` where omitted preserves previous favorites and `[]` clears them. Alternatively transact a separate `replace_favorites(user_id, song_ids)` alongside the existing function. Validate against bootstrap data before committing. Apply like-count changes only for membership differences, never double-counting a previously saved heart. Return the session shape above with `favoriteIds:["believer"]` and `likes:16029` in this example. Invalid ages, unknown IDs or persistence failure must leave the original state intact.

## 3. Age range (planned)

`ageRange(age: number) -> [number,number]` maps to `get_age_range(age: int) -> list[int]`. `{"age":27}` → `[20,29]`. Reject fractions and values outside 8–99; return ordered bounds containing the age. Python owns the boundary rules, especially 8–9 and 90–99. The mock uses illustrative decades.

## 4. Artist discovery (planned, included in load)

`load().catalog.artists` (after awaiting load) derives from `match_singer_to_genre(singers: dict, songs: list) -> dict`. Example internal input `{"singers":{"imagine_dragons":["Imagine Dragons",["believer"]]},"songs":[["believer","Believer","imagine_dragons","dramatic",125,827000,16028]]}` → `{"imagine_dragons":["dramatic"]}`; adapt to `Record<Id,Artist>` as in bootstrap. Deduplicate genres per artist. Reject dangling song or genre references.

## 5. Onboarding suggestions (planned)

`offerSongs(genreIds: Ids, artistIds: Ids) -> Ids` maps to `offer_songs(fav_genres: list, songs: list, fav_singers: list) -> list[str]`. `{"genreIds":["dramatic"],"artistIds":["imagine_dragons"]}` → `["believer","demons"]`. Use the server catalog; validate IDs, allow no matches (`[]`). Return options only: no console input, persistence or likes. The UI submits selected IDs separately through `saveProfile`.

## 6. Recommendations (planned, scoring open)

- `matchGenres(profile: Profile) -> Ids` is available for a genre-only feed. `match_songs_by_genre(songs: list, fav_genres: list, favorite_songs: list, fav_singers: list) -> list[str]`. Example `{"age":27,"genreIds":["dramatic"],"favoriteIds":["believer"],"artistIds":["imagine_dragons"]}` → `["demons","skyfall"]`. Validate referenced IDs. The mock filters by genre and excludes favorites; this method is not a separate home request.
- `recommend(profile: Profile, ageRange: [number,number]) -> Ids` uses `recommend_new_songs(songs: list, user_info: list, user_age_range: list[int]) -> list[str]`. Example `{"profile":{"age":27,"genreIds":["dramatic"],"artistIds":["imagine_dragons"],"favoriteIds":[]},"ageRange":[20,29]}` → `["believer","skyfall","demons"]`. Validate profile and matching age range. Return 3–10 distinct IDs when enough matches exist, fewer or `[]` otherwise. UI preserves rank; no invented match percentages. Reject unknown IDs or inconsistent ranges.

Mock selection uses genre, artist and favorite-song genre membership in curated order, not the final scoring algorithm. **Open:** weights, overlapping criteria, ties, high/medium/low cutoffs, whether previously liked tracks qualify, song release years and the age-to-era rule. “More than five plays” requires per-user song counts, not global views.

## 7. Activity discovery (planned, bands open)

`activitySongs(activityId: Id) -> Ids` maps to `recommend_song_by_activity(songs: list, activity: str) -> list[str]`. `{"activityId":"running"}` → e.g. `["blinding_lights","pink_white","run"]`. Validate activity ID and song BPM; unknown activity is an error, known activity with no songs returns `[]`. Python can precompute groups. Bootstrap must provide display ranges if available. **Mock only:** running 140–180, driving 100–135, resting 60–79, studying 80–100. Confirm overlaps and gaps. No extra activities are assumed.

## 8. Sorting and title search (planned)

- `binary_sort_for_songs(songs: list) -> list` runs **only at backend initialization**; no browser call. Example input rows `[["demons","Demons","imagine_dragons","dramatic",90,592002,13404],["believer","Believer","imagine_dragons","dramatic",125,827000,16028]]` → same complete rows in `believer`, `demons` order. Reject missing titles/duplicate IDs. Keep stable IDs and specify tie order.
- `search(query: string) -> {matches: Ids, related: Ids}`. Python function name proposed: `binary_search_songs(sorted_songs: list, query: str) -> list[str]`. `{"query":"bel"}` → `["believer","below"]`. Preserve returned rank. For the additional suggestions, proposed `related_songs(match_ids: list[str], songs: list) -> list[str]` takes `{"matchIds":["believer","below"]}` → e.g. `["demons","skyfall"]` using shared artist/genre metadata, excluding all actual hits. Adapter combines these into `{"matches":["believer","below"],"related":["demons","skyfall"]}`. Reject unknown hit IDs. Without related support, agree on returning an empty related list.

Use the same trimming, case normalization and lexicographic comparison for sorting and searching; agree on Unicode handling. Accept a single letter, exact or title-prefix text, not arbitrary substrings. Skip blank queries; no hits → `{"matches":[],"related":[]}`. Reject non-string queries. Do not mutate or re-sort the catalog on search. The mock scans titles; Python owns binary search.

## 9. Favorite membership and global likes (planned increment, proposed unlike)

`setFavorite(id: Id, selected: boolean) -> Session` proposes `set_favorite(user_id: str, song_id: str, selected: bool) -> dict` instead of a blind increment. `{"id":"believer","selected":true}` → `{"id":"believer","selected":true,"likes":16029}` merged into the bootstrap session. Store user membership and global count atomically. Repeat requests with the same state do nothing. `false` removes membership and decrements once, never below zero. Unknown song, invalid boolean, conflict or failed write must not alter either value. UI reverts optimistic hearts on failure.

## 10. Playback, views and history (future only)

No playback methods are called now. Simulated seconds, volume, queue and tab history are frontend-only. The following are **proposals**, not current interfaces:

- `getAudio(songId: Id) -> {url:string}` / `get_audio(song_id: str) -> dict`: `{"songId":"believer"}` → `{"url":"<authorized audio URL>"}`. Validate known ID, audio availability and access rights. File naming, storage, delivery and authorization are unresolved. Selection and URL lookup must not count views.
- `recordPlay(songId: Id, playId: string, elapsedSeconds: number)` / `record_play(user_id, song_id, play_id, elapsed_seconds) -> dict`: `{"songId":"believer","playId":"play-37","elapsedSeconds":30}` → `{"views":827001,"userPlays":6}`. Proposed threshold: 30 seconds of actual listening, once per playback ID. Reject missing IDs, invalid elapsed time or unknown songs. Deduplicate retries, resumes and seeks. Never increment on navigation, renders or simulated playback.
- Optional `recentPlays(limit: number) -> Ids` / `recent_plays(user_id: str, limit: int) -> list[str]`: `{"limit":20}` → `["believer","demons"]`. Require a known user, integer 1–20, valid song links, per-user timestamps and counts. Return distinct IDs newest first, `[]` if none. Decide retention and whether history starts on selection, actual start or counted play before syncing across devices.
