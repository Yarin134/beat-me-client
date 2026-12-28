import { useFetcher, useRouteLoaderData, type ActionFunctionArgs } from 'react-router-dom'
import { music } from './services'
import type { Session } from './services/contracts'

export function useSession() {
  const session = useRouteLoaderData<Session>('app')
  if (!session) throw new Error('Missing music catalog.')
  return session
}

export function useLike() {
  return useFetcher<typeof likeAction>({ key: 'favorite' })
}

export async function likeAction({ request }: ActionFunctionArgs) {
  const data = await request.formData()
  try {
    await music.setFavorite(String(data.get('id')), data.get('selected') === 'true')
    return { error: '' }
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Unable to save favorite.' }
  }
}

export async function homeLoader() {
  const { profile } = await music.load()
  return music.recommend(profile, await music.ageRange(profile.age))
}
