import { useEffect } from 'react'

const blocks =
  '.heading, .service, .faqarea details, .card, .step, .brief, .callout, .aboutgrid, .modestack > button, .project, .footgrid, .samples'
export default function useReveal(pathname, search) {
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (preference.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return
    const observer = new IntersectionObserver(
      (entries) => {
        let sequence = 0
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue
          observer.unobserve(target)
          if (target.dataset.seen || preference.matches || target.matches(':focus-within')) continue
          target.dataset.seen = '1'
          target.animate(
            [
              { opacity: 0, translate: '0 15px' },
              { opacity: 1, translate: '0 0' },
            ],
            {
              duration: 510,
              delay: Math.min(sequence++, 3) * 55,
              easing: 'cubic-bezier(.18,.74,.26,1)',
              fill: 'backwards',
            },
          )
        }
      },
      { rootMargin: '0px 0px 10px 0px' },
    )
    document.querySelectorAll(blocks).forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [pathname, search])
}
