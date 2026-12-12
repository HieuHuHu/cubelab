import { useEffect, useRef, useState } from 'react'
import { puzzles, type PuzzleId } from '../../data/puzzles'

function ScramblePreview({ scramble, puzzle }: { scramble: string; puzzle: PuzzleId }) {
  const mountRef = useRef<HTMLDivElement>(null)

  const [failed, setFailed] = useState(false)
  const { name, visualization } = puzzles[puzzle]

  useEffect(() => {
    const mount = mountRef.current
    let cancelled = false
    let player: import('cubing/twisty').TwistyPlayer | undefined

    void import('cubing/twisty').then(async ({ TwistyPlayer }) => {
      if (cancelled || !mount) return

      player = new TwistyPlayer({
        puzzle: visualization.puzzle,
        experimentalSetupAlg: scramble,
        visualization: visualization.format,
        controlPanel: 'none',
        background: 'none',
        hintFacelets: 'none',
      })
      await player.experimentalModel.currentPattern.get()
      if (cancelled) return
      player.style.width = '100%'
      player.style.height = '100%'
      mount.appendChild(player)
    }).catch(() => {
      if (!cancelled) setFailed(true)
    })

    return () => {
      cancelled = true
      player?.remove()
    }
  }, [scramble, visualization])

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label={failed ? `${name} preview unavailable` : `Current ${name} scramble state`}
      className="pointer-events-none grid h-full w-full place-items-center"
    >{failed ? <span className="text-xs text-cube-muted">Preview unavailable</span> : null}</div>
  )
}

export default ScramblePreview
