import { useEffect, useRef, useState } from 'react'

type ScrambleResult = { request: number; scrambleEvent: string; notation: string | null }

export function useScramble(scrambleEvent: string) {
  const workerRef = useRef<Worker | null>(null)
  const [request, setRequest] = useState(0)
  const [result, setResult] = useState<ScrambleResult | null>(null)

  useEffect(() => () => {
    workerRef.current?.terminate()
    workerRef.current = null
  }, [])

  useEffect(() => {
    let active = true
    const fail = () => {
      if (!active) return
      window.clearTimeout(timeout)
      workerRef.current?.terminate()
      workerRef.current = null
      setResult({ request, scrambleEvent, notation: null })
    }
    const timeout = window.setTimeout(fail, 15000)
    const receive = (event: MessageEvent<ScrambleResult>) => {
      if (event.data.request !== request || event.data.scrambleEvent !== scrambleEvent) return
      window.clearTimeout(timeout)
      if (event.data.notation === null) fail()
      else setResult(event.data)
    }

    try {
      workerRef.current ??= new Worker(new URL('./scramble.worker.ts', import.meta.url), { type: 'module' })
      workerRef.current.addEventListener('message', receive)
      workerRef.current.addEventListener('error', fail)
      workerRef.current.postMessage({ request, scrambleEvent })
    } catch {
      queueMicrotask(fail)
    }

    const worker = workerRef.current
    return () => {
      active = false
      window.clearTimeout(timeout)
      worker?.removeEventListener('message', receive)
      worker?.removeEventListener('error', fail)
    }
  }, [request, scrambleEvent])

  const current = result?.request === request && result.scrambleEvent === scrambleEvent ? result : null
  return {
    scramble: current?.notation ?? null,
    loading: current === null,
    requestScramble: () => setRequest((previous) => previous + 1),
  }
}
