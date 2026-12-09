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
          alg: isDetail ? algorithm.notation : undefined,
          experimentalSetupAnchor: isDetail ? 'start' : undefined,
          visualization: isDetail ? '3D' : '2D',
          experimentalSetupAlg: algorithm.visualizationSetup,
          experimentalDragInput: 'auto',
          background: 'none',
          colorScheme: isDetail ? 'dark' : undefined,
          hintFacelets: 'none',
          controlPanel: isDetail ? 'bottom-row' : 'none',
          cameraLatitude: 25,
          cameraLongitude: 35,
        })
        player.style.display = 'block'
        player.style.width = '100%'
        player.style.height = '100%'
        player.setAttribute('aria-label', `${algorithm.name} case cube state`)
        playerMount.appendChild(player)

        if (!isDetail) {
          setReady(true)
          return
        }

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
    ? 'h-64 w-full'
    : 'size-[76px] shrink-0 sm:size-[104px]'

  return (
    <div
      ref={containerRef}
      role={isDetail ? 'group' : 'img'}
      aria-label={
        algorithm.visualizationSetup
          ? `${algorithm.name} cube case visualization`
          : `${algorithm.name} case visualization unavailable`
      }
      className={`relative overflow-hidden rounded-control border border-cube-rule bg-cube-recess ${dimensions}`}
    >
      {algorithm.visualizationSetup && (
        <div
          ref={playerMountRef}
          aria-hidden={isDetail ? undefined : true}
          className="absolute inset-0 overflow-hidden"
        />
      )}
      {(!algorithm.visualizationSetup || failed || !ready) && (
        <div className="pointer-events-none flex h-full flex-col items-center justify-center gap-1 text-cube-muted">
          <Box size={isDetail ? 24 : 18} strokeWidth={1.5} aria-hidden="true" />
          <span className="px-1 text-center text-[10px] leading-3">
            {failed || !algorithm.visualizationSetup
              ? 'Case preview unavailable'
              : 'Loading…'}
          </span>
        </div>
      )}
      {isDetail && !failed && ready && (
        <p className="pointer-events-none absolute top-2 left-2 text-xs text-cube-muted">Drag to rotate</p>
      )}
    </div>
  )
}

export default AlgorithmVisualization
