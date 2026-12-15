import { lazy, Suspense } from 'react'
import { Teaser } from './teaser/Teaser'
import { readGameId } from './game/config'

const GameApp = lazy(() => import('./game/GameApp').then((m) => ({ default: m.GameApp })))

// Without ?spiel=... the start page shows (archive of the trip plus a button for a new round).
export default function App() {
  const fromUrl = readGameId()
  const gameId = fromUrl
  if (!gameId) return <Teaser />
  return (
    <Suspense fallback={<div className="min-h-[100dvh] bg-page" />}>
      <GameApp gameId={gameId} />
    </Suspense>
  )
}
