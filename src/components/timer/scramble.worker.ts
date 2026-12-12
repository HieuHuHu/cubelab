import { randomScrambleForEvent } from 'cubing/scramble'

self.addEventListener('message', async (event: MessageEvent<{ request: number; scrambleEvent: string }>) => {
  const { request, scrambleEvent } = event.data
  try {
    const scramble = await randomScrambleForEvent(scrambleEvent)
    self.postMessage({ request, scrambleEvent, notation: scramble.toString() })
  } catch {
    self.postMessage({ request, scrambleEvent, notation: null })
  }
})
