# Beat Me walkthrough

## Design provenance

The seven screen names and journeys come from the supplied Beat Me brief for Stitch project `2991952229692768567`. CLI access was blocked before export. **None of the seven HTML files was downloaded or inspected.** No visual match or comparison with Stitch is claimed. The night-club palette, Manrope and Barlow Condensed typography, illustrated sleeves and landscapes are original design choices. Preserve any later exports under the requested `screens/` paths, outside the React source.

| Screen | Route | Stitch node (unavailable) | What to try |
| --- | --- | --- | --- |
| Home Dashboard | `/` | `node_8596307564305741428` | Step through featured picks, play one, expand remaining picks. The next home visit refreshes recommendations. |
| Song Search | `/search` | `node_8073433880855329857` | Try `b`, `bel`, `Believer`, `run`, `zzz`. Matches have title highlights; related songs are separate. Down moves to the first match, Enter plays, Escape clears the input when focused. |
| Discover by Activity | `/activities` | `node_518986375300444916` | Choose Running, Driving, Resting or Studying. |
| Activity Recommendations | `/activities/:id` | `node_12831704807799940564` | Check the BPM band and individual tracks. Play a mix or start from a row. |
| Onboarding | `/onboarding` | `node_6322008768911921166` | Welcome, age, genres, artists, suggestions, review. Back preserves selections. Finish replaces the demo profile and favorites. |
| My Library | `/library` | `node_10333376073485881393` | Switch between favorites, artists and recently played; filter by title/artist or sort by title/BPM. |
| User Preferences | `/preferences` | `node_15188769792002075544` | Edit a draft, filter artists by genre, choose from suggestions or the full catalog, then save or cancel. |

## Enhancements and limits

- Play a featured song to spin its record. The record and meter use BPM for timing; the seek waveform is illustrative, not an audio analysis. Changing picks slides the next sleeve into view. Reduced-motion settings disable decorative movement.

- A persistent simulated transport supports seek, previous/next, auto-advance, pause, a selectable queue and desktop volume/mute. It stops at the end. No views are recorded. History lists the last 20 distinct tracks started in this tab, newest first.
- Optimistic hearts synchronize across player, songs and library. Global totals and membership are separate. Failed saves revert; profile edits only apply on save.
- Desktop sidebar becomes bottom navigation on small screens. Keyboard focus, loading placeholders, empty states, retries, toast feedback and reduced motion are supported.
- Local artwork is unrelated to commercial album covers. Artist tiles use representative track art. Durations, popularity, ages, BPM and rankings are illustrative, not verified statistics.
- Search debounces 300 ms and uses React Router fetchers to discard superseded results. The mock only simulates expected responses. It is **not** the academic binary search.
- One local demo listener, no account sync or real audio. The [handoff](BACKEND_CONTRACTS.md) covers future persistence, ranking, activity bands and playback. Keyboard shortcuts, filtering, sorting and the local player require no Python changes.
