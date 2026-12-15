import { SUPABASE_KEY, SUPABASE_URL } from '../game/config'

export type ChatMessage = { role: 'user' | 'assistant'; content: string }

const ENDPOINT = `${SUPABASE_URL}/functions/v1/dresden-chat`

/** Sends the conversation to the Supabase function "dresden-chat" and returns the answer text. */
export async function askAugust(messages: ChatMessage[], signal?: AbortSignal): Promise<string> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    body: JSON.stringify({ messages: messages.slice(-12) }),
  })
  if (!res.ok) throw new Error(res.status === 404 ? 'not-deployed' : `http-${res.status}`)
  const data = (await res.json()) as { reply?: string }
  if (!data.reply) throw new Error('empty')
  return data.reply
}
