import { randomScrambleForEvent } from 'cubing/scramble'

self.addEventListener('message', async (event: MessageEvent<{ request: number; scrambleEvent: string }>) => {
  // Vite also loads this chunk in cubing.js's nested worker. Ignore its RPC messages.
  if (!Number.isInteger(event.data?.request) || typeof event.data?.scrambleEvent !== 'string') return
  const { request, scrambleEvent } = event.data
  try {
    const scramble = await randomScrambleForEvent(scrambleEvent)
    self.postMessage({ request, scrambleEvent, notation: scramble.toString() })
  } catch {
    self.postMessage({ request, scrambleEvent, notation: null })
  }
})
