const featured: Record<string, string> = {
  midnight_city: 'night', the_less: 'running', blinding_lights: 'driving',
  believer: 'running', a_moment_apart: 'studying', let_her_go: 'resting',
}

export function backdrop(id: string) {
  return `/art/${featured[id] ?? id}.webp`
}

export function duration(id: string) {
  return 170 + (id.charCodeAt(0) * id.length) % 95
}

export function time(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}
