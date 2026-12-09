import { useEffect, useEffectEvent, useRef, useState } from 'react'

export const holdOptions = [100, 200, 300, 500, 750, 1000]
const holdKey = 'cubelab:timer-space-hold-ms'

function readHoldMs() {
  try {
    const value = Number(window.localStorage.getItem(holdKey))
    if (holdOptions.includes(value)) return value
  } catch {
    // The setting is still usable for the current visit.
  }
  return 300
}

export function useSpaceTimer(canStart: boolean, running: boolean, toggleTimer: () => void) {
  const [holdMs, setHoldMs] = useState(readHoldMs)
  const [readiness, setReadiness] = useState<'idle' | 'holding' | 'ready'>('idle')
  const buttonRef = useRef<HTMLButtonElement>(null)
  const holdRef = useRef<{ started: number; duration: number; timeout: number } | null>(null)

  function changeHoldMs(value: number) {
    setHoldMs(value)
    try {
      window.localStorage.setItem(holdKey, String(value))
    } catch {
      // Keep the selected duration in memory when storage is unavailable.
    }
  }

  function cancelHold() {
    const hold = holdRef.current
    if (hold) {
      window.clearTimeout(hold.timeout)
      holdRef.current = null
      setReadiness('idle')
    }
  }

  const keyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape' || event.key === 'Tab') cancelHold()

    const target = event.target
    if (
      event.code !== 'Space' || event.defaultPrevented ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      (target instanceof HTMLElement && target !== buttonRef.current &&
        (target.isContentEditable || target.closest('button, input, select, textarea')))
    ) {
      return
    }

    event.preventDefault()
    if (event.repeat || holdRef.current) return

    if (running) {
      toggleTimer()
    } else if (canStart) {
      holdRef.current = {
        started: performance.now(),
        duration: holdMs,
        timeout: window.setTimeout(() => setReadiness('ready'), holdMs),
      }
      setReadiness('holding')
    }
  })

  const keyUp = useEffectEvent((event: KeyboardEvent) => {
    if (event.code !== 'Space' || !holdRef.current) return

    event.preventDefault()
    const { started, duration } = holdRef.current
    cancelHold()
    if (canStart && !running && performance.now() - started >= duration) toggleTimer()
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => keyDown(event)
    const onKeyUp = (event: KeyboardEvent) => keyUp(event)
    const onVisibilityChange = () => {
      if (document.hidden) cancelHold()
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', cancelHold)
    window.addEventListener('pointerdown', cancelHold)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', cancelHold)
      window.removeEventListener('pointerdown', cancelHold)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      if (holdRef.current) window.clearTimeout(holdRef.current.timeout)
      holdRef.current = null
    }
  }, [])

  return { readiness, holdMs, changeHoldMs, buttonRef }
}
