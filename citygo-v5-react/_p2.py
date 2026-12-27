import pathlib
p = pathlib.Path('src/App.tsx')
s = p.read_text(encoding='utf-8')
old = """  useEffect(() => {
    if (reduce) return
    const mm = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mm.matches) return
    const ctx = gsap.context(() => {
      gsap.from('.booking-glass', {
        y: 36,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        delay: 0.05,
        clearProps: 'opacity,transform',
      })
      gsap.utils.toArray<HTMLElement>('.booking-form .field-row, .booking-form .btn-block, .form-note').forEach((el, i) => {
        gsap.from(el, {
          y: 18,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          delay: 0.2 + i * 0.06,
          clearProps: 'opacity,transform',
        })
      })
      gsap.from('.footer-inner > div', {
        y: 28,
        opacity: 0,
        stagger: 0.12,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.footer', start: 'top 85%' },
        clearProps: 'opacity,transform',
      })
    })
    return () => ctx.revert()
  }, [reduce])"""
new = """  useEffect(() => {
    if (reduce) return
    let ctx: { revert: () => void } | null = null
    let cancelled = false
    ;(async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ])
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      ctx = gsap.context(() => {
        gsap.from('.booking-glass', {
          y: 28,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          delay: 0.05,
          clearProps: 'opacity,transform',
        })
        gsap.utils.toArray<HTMLElement>('.booking-form .field-row, .booking-form .btn-block, .form-note').forEach((el, i) => {
          gsap.from(el, {
            y: 16,
            opacity: 0,
            duration: 0.6,
            ease: 'power2.out',
            delay: 0.15 + i * 0.05,
            clearProps: 'opacity,transform',
          })
        })
        gsap.utils.toArray<HTMLElement>('.footer-cta, .footer-main, .footer-bottom').forEach((el, i) => {
          gsap.from(el, {
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
            y: 14,
            opacity: 0,
            duration: 0.6,
            ease: 'power2.out',
            delay: i * 0.04,
            clearProps: 'opacity,transform',
          })
        })
      })
    })()
    return () => { cancelled = true; ctx?.revert() }
  }, [reduce])"""
if old not in s:
    print('MISS')
    # debug
    import re
    idx = s.find("const ctx = gsap.context")
    print('idx', idx)
    raise SystemExit(1)
p.write_text(s.replace(old,new,1), encoding='utf-8')
print('ok')
