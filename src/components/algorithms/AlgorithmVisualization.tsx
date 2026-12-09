import { Box } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { AlgorithmCase } from '../../types/algorithm'

type AlgorithmVisualizationProps = {
  algorithm: AlgorithmCase
  size?: 'card' | 'detail'
}

function AlgorithmVisualization({
  algorithm,
  size = 'card',
}: AlgorithmVisualizationProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const playerMountRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === 'undefined',
  )
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const isDetail = size === 'detail'

  useEffect(() => {
    const container = containerRef.current
    if (!container) {
      return
    }

    if (typeof IntersectionObserver === 'undefined') {
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) =>
        setVisible(
          document.visibilityState === 'visible' && entry.isIntersecting,
        ),
      { rootMargin: '0px' },
    )
    observer.observe(container)
    const updateVisibility = () => {
      const bounds = container.getBoundingClientRect()
      setVisible(
        document.visibilityState === 'visible' &&
          bounds.top < window.innerHeight &&
          bounds.bottom > 0 &&
          bounds.left < window.innerWidth &&
          bounds.right > 0,
      )
    }
    document.addEventListener('visibilitychange', updateVisibility)
    updateVisibility()

    return () => {
      document.removeEventListener('visibilitychange', updateVisibility)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    const playerMount = playerMountRef.current
    if (!visible || !playerMount || !algorithm.visualizationSetup) {
      return
    }

    setReady(false)
    setFailed(false)
    let cancelled = false
    let player: import('cubing/twisty').TwistyPlayer | undefined

    async function mountPlayer() {
      try {
        const { TwistyPlayer } = await import('cubing/twisty')
        if (cancelled) {
          return
        }

        player = new TwistyPlayer({
          puzzle: '3x3x3',
          alg: algorithm.notation,
          experimentalSetupAnchor: 'start',
          visualization: '3D',
          experimentalSetupAlg: algorithm.visualizationSetup,
          experimentalDragInput: 'auto',
          background: 'none',
          controlPanel: 'bottom-row',
          cameraLatitude: 25,
          cameraLongitude: 35,
        })
        player.style.display = 'block'
        player.style.width = '384px'
        player.style.height = '256px'
        player.style.transform = `scale(${isDetail ? 2 / 3 : 0.26})`
        player.style.transformOrigin = 'top left'
        player.setAttribute('aria-label', `${algorithm.name} case cube state`)
        playerMount.appendChild(player)

        let canvas: HTMLCanvasElement | undefined
        for (let attempt = 0; attempt < 50 && !cancelled; attempt += 1) {
          canvas = (await player.experimentalCurrentCanvases())[0]
          if (canvas) {
            break
          }
          await new Promise((resolve) => window.setTimeout(resolve, 100))
        }

        if (!canvas || canvas.width === 0 || canvas.height === 0) {
          throw new Error('The 3D renderer did not create a visible canvas.')
        }

        const canvasHeight = canvas.style.height
        canvas.style.height = `${canvas.clientHeight + 1}px`
        await new Promise((resolve) => window.setTimeout(resolve, 200))
        if (cancelled) {
          return
        }

        canvas.style.height = canvasHeight
        setReady(true)
      } catch {
        if (!cancelled) {
          player?.remove()
          setFailed(true)
        }
      }
    }

    void mountPlayer()

    return () => {
      cancelled = true
      player?.pause()
      player?.remove()
    }
  }, [algorithm.name, algorithm.notation, algorithm.visualizationSetup, isDetail, visible])

  const dimensions = isDetail
    ? 'h-64 w-full max-w-sm'
    : 'h-[100px] w-[100px] shrink-0'

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={
        algorithm.visualizationSetup
          ? `${algorithm.name} cube case visualization`
          : `${algorithm.name} case visualization unavailable`
      }
      className={`relative overflow-hidden rounded-md border border-white/[0.08] bg-[#0b0e12] ${dimensions}`}
    >
      {algorithm.visualizationSetup && !failed && (
        <div
          ref={playerMountRef}
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden"
        />
      )}
      {(!algorithm.visualizationSetup || failed || !ready) && (
        <div className="flex h-full flex-col items-center justify-center gap-1 text-slate-600">
          <Box size={isDetail ? 24 : 18} strokeWidth={1.5} aria-hidden="true" />
          <span className="px-1 text-center text-[9px] leading-3">
            {failed || !algorithm.visualizationSetup
              ? 'Case preview unavailable'
              : 'Loading case preview'}
          </span>
        </div>
      )}
      {algorithm.visualizationSetup && !failed && ready && (
        <>
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-[#0b0e12] ${isDetail ? 'h-10' : 'h-4'}`}
          />
          {isDetail && (
            <div className="pointer-events-none absolute left-2 top-2 z-10 text-[10px] text-slate-500">
              Drag to rotate
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default AlgorithmVisualization
