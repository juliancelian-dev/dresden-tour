import { motion, useReducedMotion } from 'motion/react'
import { Check } from '@phosphor-icons/react'
import { CREW, crewById, type PlayerId } from '../../data/trip'
import { keys, LOBBY, type GameState } from '../logic'
import type { NewEvent, SendResult } from '../events'
import { Avatar, Niche } from './bits'
import { ConfirmButton } from './TaskCard'

/** Start line: the game opens once all four tapped "bereit". */
export function Lobby({
  me,
  game,
  send,
  onSwitch,
}: {
  me: PlayerId
  game: GameState
  send: (ev: NewEvent) => Promise<SendResult>
  onSwitch: () => void
}) {
  const reduce = useReducedMotion()
  const imReady = game.ready.includes(me)
  const missing = CREW.map((m) => m.id).filter((id) => !game.ready.includes(id))
  const names = (ids: PlayerId[]) => ids.map((id) => crewById(id).name).join(', ').replace(/, ([^,]*)$/, ' und $1')

  return (
    <main className="mx-auto flex min-h-[100svh] max-w-[560px] flex-col justify-center px-5 pb-[calc(32px+env(safe-area-inset-bottom,0px))] pt-[calc(24px+env(safe-area-inset-top,0px))]">
      <div className="flex items-end gap-4">
        <Niche src="img/august-zeigt.webp" alt="August an der Startlinie" className="h-[180px] w-[120px]" />
        <div className="mb-4 rounded-3xl rounded-bl-md bg-surface px-4 py-3 text-[15px] leading-snug shadow-[var(--shadow)]">
          {imReady ? `Gut. Jetzt ${missing.length === 1 ? 'fehlt' : 'fehlen'} nur noch ${names(missing)}.` : `Na, ${crewById(me).name}? Bereit für meine Stadt?`}
        </div>
      </div>
      <h1 className="mt-6 font-display text-[40px] font-extrabold leading-[1.02] tracking-tight">Startlinie</h1>
      <p className="mt-2 text-ink-soft">Los geht es, sobald alle vier auf bereit getippt haben.</p>

      <ul className="mt-6 grid grid-cols-2 gap-3">
        {CREW.map((m, i) => {
          const ready = game.ready.includes(m.id)
          const joined = game.joined.includes(m.id)
          return (
            <motion.li
              key={m.id}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24, delay: i * 0.05 }}
              className={`relative flex flex-col items-center rounded-3xl p-3 shadow-[var(--shadow)] ${ready ? 'bg-accent text-on-accent' : 'bg-surface'}`}
            >
              {ready && (
                <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-page text-accent" aria-hidden="true">
                  <Check size={18} weight="bold" />
                </span>
              )}
              <Avatar id={m.id} size={88} />
              <span className="mt-2 font-display text-lg font-extrabold">{m.name}</span>
              <span className={`text-sm ${ready ? '' : 'text-ink-soft'}`}>{ready ? 'bereit' : joined ? 'angemeldet' : 'noch nicht da'}</span>
            </motion.li>
          )
        })}
      </ul>

      {!imReady ? (
        <button
          type="button"
          onClick={() => send({ key: keys.ready(me), kind: 'join', player: me, payload: { ready: true } })}
          className="clay-btn mt-6 h-14 w-full rounded-full bg-accent font-display text-lg font-extrabold text-on-accent"
        >
          Ich bin bereit
        </button>
      ) : (
        <p className="mt-6 rounded-2xl bg-surface p-4 text-center font-semibold" role="status">
          Du bist bereit. Die Seite springt von selbst ins Spiel.
        </p>
      )}

      {imReady && missing.length > 0 && (
        <ConfirmButton
          label="Jemand hat kein Handy? Ohne ihn starten"
          confirmLabel={`Sicher? ${names(missing)} ${missing.length === 1 ? 'kann' : 'können'} später noch einsteigen`}
          onConfirm={() => send({ key: keys.force(LOBBY), kind: 'force', task: LOBBY })}
          className="mt-4 min-h-11 text-center text-sm font-semibold text-accent underline underline-offset-4"
        />
      )}

      <button type="button" onClick={onSwitch} className="mt-2 min-h-11 text-sm text-ink-soft underline underline-offset-4">
        Falschen Namen gewählt?
      </button>
    </main>
  )
}
