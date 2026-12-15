import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChatCircleDots, PaperPlaneRight, X } from '@phosphor-icons/react'
import { askAugust, type ChatMessage } from './api'

const START: ChatMessage = {
  role: 'assistant',
  content: 'Frag, was du über Dresden wissen willst. Ich antworte kurz und sage es, wenn ich etwas nicht sicher weiß.',
}

function errorText(e: unknown) {
  if (e instanceof Error && e.message === 'not-deployed') return 'Der Chat ist noch nicht eingerichtet. Frag Julian.'
  return 'Hat nicht geklappt. Prüf dein Netz und versuch es nochmal.'
}

/** Floating button bottom right, opens a chat sheet. Sits above the tab bar. */
export function ChatFab() {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([START])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: reduce ? 'auto' : 'smooth' })
  }, [messages, busy, error, open, reduce])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => () => abortRef.current?.abort(), [])

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    const q = text.trim()
    if (!q || busy) return
    const next = [...messages, { role: 'user' as const, content: q }]
    setMessages(next)
    setText('')
    setError(null)
    setBusy(true)
    abortRef.current = new AbortController()
    try {
      // The greeting is local only, the function gets the real conversation
      const reply = await askAugust(next.slice(1), abortRef.current.signal)
      setMessages((m) => [...m, { role: 'assistant', content: reply }])
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setError(errorText(err))
    } finally {
      setBusy(false)
      inputRef.current?.focus()
    }
  }

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            type="button"
            aria-label="Dresden-Chat öffnen"
            onClick={() => setOpen(true)}
            initial={reduce ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={reduce ? undefined : { scale: 0.6, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="clay-btn fixed bottom-[calc(96px+env(safe-area-inset-bottom,0px))] right-[max(20px,calc(50%-260px))] z-[1050] grid h-14 w-14 place-items-center rounded-full bg-accent text-on-accent"
          >
            <ChatCircleDots size={28} weight="bold" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key="chat"
            role="dialog"
            aria-label="Dresden-Chat"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: 24 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="fixed inset-x-0 bottom-0 z-[1200] mx-auto flex h-[min(78dvh,640px)] max-w-[560px] flex-col rounded-t-3xl bg-surface shadow-[var(--shadow)]"
          >
            <header className="flex items-center gap-3 px-5 pb-3 pt-4">
              <img src="img/august-denkt.webp" alt="" className="h-10 w-10 rounded-full bg-niche object-cover object-top" />
              <div className="flex-1 leading-tight">
                <p className="font-display text-lg font-extrabold">Frag August</p>
                <p className="text-sm text-ink-soft">Alles rund um Dresden</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Chat schließen" className="grid h-11 w-11 place-items-center rounded-full active:bg-page">
                <X size={22} weight="bold" />
              </button>
            </header>

            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-5 py-2" aria-live="polite">
              {messages.map((m, i) => (
                <p
                  key={i}
                  className={`max-w-[85%] whitespace-pre-wrap rounded-3xl px-4 py-2.5 ${m.role === 'user' ? 'ml-auto bg-accent text-on-accent' : 'bg-page text-ink'}`}
                >
                  {m.content}
                </p>
              ))}
              {busy && <p className="w-fit rounded-3xl bg-page px-4 py-2.5 text-ink-soft">August überlegt ...</p>}
              {error && (
                <p role="alert" className="rounded-3xl bg-[#c2483a] px-4 py-2.5 text-[#fff9f0]">
                  {error}
                </p>
              )}
            </div>

            <form onSubmit={send} className="flex gap-2 px-5 pb-[calc(16px+env(safe-area-inset-bottom,0px))] pt-3">
              <input
                ref={inputRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={500}
                placeholder="Deine Frage"
                aria-label="Deine Frage zu Dresden"
                enterKeyHint="send"
                className="h-12 min-w-0 flex-1 rounded-full bg-page px-5 text-ink outline-none placeholder:text-ink-soft focus-visible:ring-2 focus-visible:ring-accent"
              />
              <button type="submit" disabled={busy || !text.trim()} aria-label="Senden" className="clay-btn grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent text-on-accent">
                <PaperPlaneRight size={22} weight="bold" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
