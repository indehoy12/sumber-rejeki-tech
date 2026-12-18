import { useEffect, useRef, useState } from 'react'

const INTERVAL_MS = 6000
const reduced = '(prefers-reduced-motion: reduce)'

export default function useShowcase(count) {
  const panel = useRef(null)
  const [slide, setSlide] = useState({ index: 0, direction: 1 })
  const [paused, setPaused] = useState(() => window.matchMedia(reduced).matches)
  const [interacting, hold] = useState(false)

  const move = (direction) =>
    setSlide(({ index }) => ({
      index: (index + count + direction) % count,
      direction,
    }))

  useEffect(() => {
    const motion = window.matchMedia(reduced)
    const changed = () => {
      if (motion.matches) setPaused(true)
    }
    motion.addEventListener('change', changed)
    return () => motion.removeEventListener('change', changed)
  }, [])

  // Count six seconds only while the photo is on screen.
  useEffect(() => {
    const node = panel.current
    if (!node || count < 2 || paused || interacting) return
    let timer
    let visible = !('IntersectionObserver' in window)
    const restart = () => {
      clearTimeout(timer)
      if (!visible || document.hidden) return
      timer = setTimeout(
        () =>
          setSlide(({ index }) => ({
            index: (index + 1) % count,
            direction: 1,
          })),
        INTERVAL_MS,
      )
    }
    const observer = visible
      ? null
      : new IntersectionObserver(
          ([entry]) => {
            visible = entry.intersectionRatio >= 0.45
            restart()
          },
          { threshold: [0, 0.45] },
        )
    observer?.observe(node)
    document.addEventListener('visibilitychange', restart)
    restart()
    return () => {
      clearTimeout(timer)
      observer?.disconnect()
      document.removeEventListener('visibilitychange', restart)
    }
  }, [count, paused, interacting, slide])
  return { panel, ...slide, move, paused, toggle: () => setPaused((v) => !v), hold }
}
