import { useEffect, useState } from 'react'

export function useLiteMode() {
  const [lite, setLite] = useState(() => {
    if (typeof window === 'undefined') return false
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const small = window.matchMedia('(max-width: 900px)').matches
    const lowCpu = typeof navigator !== 'undefined' && navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4
    const saveData = typeof navigator !== 'undefined' && (navigator as any).connection?.saveData === true
    return reduce || saveData || (coarse && small) || (small && lowCpu)
  })

  useEffect(() => {
    const mqs = [
      window.matchMedia('(prefers-reduced-motion: reduce)'),
      window.matchMedia('(pointer: coarse)'),
      window.matchMedia('(max-width: 900px)'),
    ]
    const update = () => {
      const reduce = mqs[0].matches
      const coarse = mqs[1].matches
      const small = mqs[2].matches
      const lowCpu = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4
      const saveData = (navigator as any).connection?.saveData === true
      setLite(reduce || saveData || (coarse && small) || (small && lowCpu))
    }
    mqs.forEach((mq) => mq.addEventListener('change', update))
    return () => mqs.forEach((mq) => mq.removeEventListener('change', update))
  }, [])

  return lite
}
