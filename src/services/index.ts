import { createMock } from './mock'
import type { MusicService } from './contracts'

export const music: MusicService = createMock(() => window.localStorage)
