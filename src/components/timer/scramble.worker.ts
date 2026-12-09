import { randomScrambleForEvent } from 'cubing/scramble'

self.addEventListener('message', async (event: MessageEvent<number>) => {
  const request = event.data
  try {
    const scramble = await randomScrambleForEvent('333')
    self.postMessage({ request, notation: scramble.toString() })
  } catch {
    self.postMessage({ request, notation: null })
  }
})
