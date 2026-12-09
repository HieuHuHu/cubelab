import { useEffect, useRef } from 'react'

function ScramblePreview({ scramble }: { scramble: string }) {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    let cancelled = false
    let player: import('cubing/twisty').TwistyPlayer | undefined

    void import('cubing/twisty').then(({ TwistyPlayer }) => {
      if (cancelled || !mount) return

      player = new TwistyPlayer({
        puzzle: '3x3x3',
        experimentalSetupAlg: scramble,
        visualization: '2D',
        controlPanel: 'none',
        background: 'none',
        hintFacelets: 'none',
      })
      player.style.width = '100%'
      player.style.height = '100%'
      mount.appendChild(player)
    }).catch(() => {
      // Scramble notation remains available if the optional preview cannot load.
    })

    return () => {
      cancelled = true
      player?.remove()
    }
  }, [scramble])

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label="Current scramble cube state"
      className="pointer-events-none h-full w-full"
    />
  )
}

export default ScramblePreview
