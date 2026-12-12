import { Box, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ReferenceCase } from '../../types/algorithm'
import { puzzles } from '../../data/puzzles'
import ScramblePreview from '../timer/ScramblePreview'
import { caseOrientation, caseThumbnail } from './caseThumbnail'

type AlgorithmVisualizationProps = {
  algorithm: ReferenceCase
  size?: 'card' | 'detail' | 'trainer'
}

function AlgorithmVisualization({
  algorithm,
  size = 'card',
}: AlgorithmVisualizationProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const playerMountRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<import('cubing/twisty').TwistyPlayer | null>(null)
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === 'undefined',
  )
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [thumbnail, setThumbnail] = useState<string | null>(null)
  const isDetail = size === 'detail'
  const puzzle = 'puzzle' in algorithm ? algorithm.puzzle : null
  const orientation = algorithm.startingOrientation ?? (puzzle ? '' : caseOrientation)
  const setup = algorithm.visualizationSetup
  const playbackSetup = setup && (orientation ? orientation + ' ' + setup : setup)
  const use3D = !puzzle || puzzle === '333' || (puzzle === '222' && algorithm.verificationStatus === 'model-verified')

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
    const setup = algorithm.visualizationSetup
    if ('puzzle' in algorithm || isDetail || !visible || !setup || thumbnail) return

    let active = true
    void caseThumbnail(setup, algorithm.category).then((image) => {
      if (active) {
        setThumbnail(image)
        setFailed(false)
      }
    }).catch(() => {
      if (active) setFailed(true)
    })
    return () => { active = false }
  }, [algorithm, isDetail, thumbnail, visible])

  useEffect(() => {
    const playerMount = playerMountRef.current
    if (!isDetail || !visible || !playerMount || !playbackSetup) {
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
          puzzle: puzzle ? puzzles[puzzle].visualization.puzzle : '3x3x3',
          alg: algorithm.notation,
          experimentalSetupAnchor: 'start',
          visualization: use3D ? '3D' : '2D',
          experimentalSetupAlg: playbackSetup,
          experimentalDragInput: 'auto',
          background: 'none',
          colorScheme: 'dark',
          hintFacelets: 'none',
          controlPanel: 'bottom-row',
          cameraLatitude: 25,
          cameraLongitude: 35,
        })
        player.style.display = 'block'
        player.style.width = '100%'
        player.style.height = '100%'
        player.setAttribute('aria-label', `${algorithm.name} case cube state`)
        playerMount.appendChild(player)

        if (!use3D) {
          await player.experimentalModel.currentPattern.get()
          if (!cancelled) {
            playerRef.current = player
            setReady(true)
          }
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
        playerRef.current = player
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
      playerRef.current = null
      player?.pause()
      player?.remove()
    }
  }, [algorithm.name, algorithm.notation, playbackSetup, isDetail, visible, puzzle, use3D])

  const dimensions = isDetail
    ? 'h-64 w-full'
    : size === 'trainer' ? 'size-44 shrink-0' : 'size-[76px] shrink-0 sm:size-[104px]'

  return (
    <div
      ref={containerRef}
      role={isDetail ? 'group' : 'img'}
      aria-label={
        size === 'trainer' ? 'Practice case cube diagram' : algorithm.visualizationSetup
          ? `${algorithm.name} cube case visualization`
          : `${algorithm.name} case visualization unavailable`
      }
      className={`relative overflow-hidden rounded-control border border-cube-rule bg-cube-recess ${dimensions}`}
    >
      {isDetail && algorithm.visualizationSetup && (
        <div
          ref={playerMountRef}
          aria-hidden={isDetail ? undefined : true}
          className="absolute inset-0 overflow-hidden"
        />
      )}
      {puzzle && !isDetail && visible && playbackSetup && <ScramblePreview scramble={playbackSetup} puzzle={puzzle} />}
      {thumbnail && <img src={thumbnail} alt="" width={104} height={104} className="size-full object-contain p-1.5" />}
      {(!algorithm.visualizationSetup || failed || !(isDetail ? ready : puzzle ? visible : thumbnail)) && (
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
        <>
          {use3D && <p className="pointer-events-none absolute top-3 left-2 text-xs text-cube-muted">Drag to rotate</p>}
          <button
            type="button"
            className="ui-button absolute top-2 right-2 text-xs"
            onClick={() => {
              const player = playerRef.current
              if (!player) return
              player.pause()
              player.jumpToStart({ flash: false })
              player.play()
            }}
          >
            <Play size={13} fill="currentColor" aria-hidden="true" />
            Play algorithm
          </button>
        </>
      )}
    </div>
  )
}

export default AlgorithmVisualization
