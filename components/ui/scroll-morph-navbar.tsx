import {useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent} from 'react'
import {AnimatePresence, motion, useReducedMotion} from 'framer-motion'

export type MorphLink = {label: string, href: string}

type Props = {
  links: MorphLink[]
  onStart: () => void
  homeHref?: string
}

const ROW = 44
const NAV_H = 88
const COMPACT_H = 64
const FLOAT = 20
const MAX_W = 1200
const PAD = 40
const BREAKPOINT = 1040
const EASE: [number, number, number, number] = [0.45, 0, 0.15, 1]
const SOFT: [number, number, number, number] = [0.22, 1, 0.36, 1]
const MORPH = {type: 'tween' as const, duration: 0.62, ease: EASE}
const PILL = {type: 'spring' as const, stiffness: 700, damping: 48, mass: 0.6}

const COLORS = {
  text: '#343433',
  hover: 'rgba(18, 18, 18, 0.08)',
  glass: 'rgba(251, 250, 249, 0.78)',
  border: 'rgba(18, 18, 18, 0.08)',
  button: '#121212',
  buttonText: '#ffffff',
  menu: 'rgba(251, 250, 249, 0.94)',
  active: '#254dfa',
}

function hashOf(href: string) {
  const i = href.indexOf('#')
  if (i < 0) return null
  const id = href.slice(i + 1)
  return id && document.getElementById(id) ? id : null
}

export function ScrollMorphNavbar({links, onStart, homeHref = '#home'}: Props) {
  const id = useId().replace(/:/g, '')
  const menuId = 'smn-menu-' + id
  const reduce = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLDivElement>(null)
  const linksRef = useRef<HTMLDivElement>(null)
  const ctaRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const scrolledRef = useRef(false)
  const sizeRef = useRef({root: 0, logo: 0, links: 0, cta: 0})
  const pillRef = useRef({x: 0, w: 0})
  const wasLit = useRef(false)
  const [size, setSize] = useState(sizeRef.current)
  const [ready, setReady] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [hovered, setHovered] = useState<number | null>(null)
  const [spy, setSpy] = useState(-1)
  const [instant, setInstant] = useState(false)
  const instantTimer = useRef(0)

  const rootWidth = size.root
  const isMobile = rootWidth > 0 && rootWidth < BREAKPOINT
  const compact = scrolled || (menuOpen && isMobile)
  const measured = rootWidth > 0 && (isMobile || size.logo > 0)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const measure = () => {
      const next = {
        root: root.offsetWidth,
        logo: logoRef.current?.offsetWidth ?? 0,
        links: linksRef.current?.offsetWidth ?? 0,
        cta: ctaRef.current?.offsetWidth ?? 0,
      }
      const prev = sizeRef.current
      if (prev.root === next.root && prev.logo === next.logo && prev.links === next.links && prev.cta === next.cta) return
      if (prev.root > 0) {
        setInstant(true)
        clearTimeout(instantTimer.current)
        instantTimer.current = window.setTimeout(() => setInstant(false), 200)
      }
      sizeRef.current = next
      setSize(next)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    if (logoRef.current) ro.observe(logoRef.current)
    if (linksRef.current) ro.observe(linksRef.current)
    if (ctaRef.current) ro.observe(ctaRef.current)
    return () => ro.disconnect()
  }, [isMobile, links.length])

  useEffect(() => () => clearTimeout(instantTimer.current), [])

  useEffect(() => {
    if (ready || rootWidth === 0) return
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [rootWidth, ready])

  useEffect(() => {
    const ids = links.map(link => hashOf(link.href))
    let frame = 0
    const run = () => {
      frame = 0
      const line = window.innerHeight * 0.4
      let idx = -1
      let last = -1
      ids.forEach((sid, i) => {
        if (!sid) return
        const el = document.getElementById(sid)
        if (!el) return
        last = i
        const box = el.getBoundingClientRect()
        if (box.top <= line && box.bottom > line) idx = i
      })
      const doc = document.documentElement
      if (last >= 0 && window.innerHeight + window.scrollY >= doc.scrollHeight - 2) idx = last
      setSpy(prev => prev === idx ? prev : idx)
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(run) }
    run()
    addEventListener('scroll', onScroll, {passive: true})
    addEventListener('resize', onScroll)
    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [links])

  useEffect(() => {
    let frame = 0
    const threshold = 40
    const update = () => {
      frame = 0
      const y = Math.max(0, window.scrollY)
      let next = scrolledRef.current
      if (!next && y > threshold) next = true
      else if (next && y < Math.max(0, threshold - 24)) next = false
      if (next !== scrolledRef.current) {
        scrolledRef.current = next
        setScrolled(next)
      }
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    addEventListener('scroll', onScroll, {passive: true})
    return () => {
      removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false) }
    const onDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [menuOpen])

  useEffect(() => { if (!isMobile && menuOpen) setMenuOpen(false) }, [isMobile, menuOpen])

  const go = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    const sid = hashOf(href)
    const el = sid ? document.getElementById(sid) : null
    if (!el) return
    event.preventDefault()
    el.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'})
    try { history.replaceState(null, '', '#' + sid) } catch {}
  }

  const fullW = Math.min(rootWidth || MAX_W, MAX_W)
  const fullLeft = ((rootWidth || MAX_W) - fullW) / 2
  const inset = (COMPACT_H - ROW) / 2
  const padL = isMobile ? Math.min(PAD, 20) : PAD
  const padR = padL
  const cPadL = Math.max(24, inset + 16)
  const cPadR = inset
  let bar = {x: fullLeft, w: fullW}
  let logoX = fullLeft + padL
  let linksX = 0
  let ctaX = fullLeft + fullW - padR - size.cta
  let menuX = fullLeft + fullW - padR - ROW
  if (isMobile) {
    if (compact) {
      bar = {x: 12, w: rootWidth - 24}
      logoX = 12 + cPadL
      menuX = rootWidth - 12 - inset - ROW
    }
  } else if (measured) {
    const centered = rootWidth / 2 - size.links / 2
    const minLinks = logoX + size.logo + 36
    const maxLinks = ctaX - 24 - size.links
    linksX = Math.max(minLinks, Math.min(centered, maxLinks))
    if (compact) {
      const width = Math.min(Math.ceil(cPadL + size.logo + 36 + size.links + 24 + size.cta + cPadR), fullW)
      bar = {x: (rootWidth - width) / 2, w: width}
      logoX = bar.x + cPadL
      linksX = logoX + size.logo + 36
      ctaX = linksX + size.links + 24
    }
  }

  const barY = compact ? FLOAT : 0
  const barH = compact ? COMPACT_H : NAV_H
  const rowY = barY + barH / 2 - ROW / 2
  const motionOn = !reduce && ready && !instant
  const morph = motionOn ? MORPH : {duration: 0}
  const fade = motionOn ? {duration: 0.45, ease: SOFT} : {duration: 0}
  const glass = 'blur(18px) saturate(1.6)'
  const shadow = '0px 1px 2px rgba(0,0,0,0.05), 0px 12px 32px -8px rgba(0,0,0,0.16)'
  const active = spy
  const lit = hovered ?? active
  const litEl = lit >= 0 ? itemRefs.current[lit] : null
  if (litEl) pillRef.current = {x: litEl.offsetLeft, w: litEl.offsetWidth}
  const pill = pillRef.current
  const pillJump = !wasLit.current
  useEffect(() => { wasLit.current = lit >= 0 })

  const place = (x: number): CSSProperties => measured
    ? {position: 'absolute', top: 0, left: 0, height: ROW, display: 'flex', alignItems: 'center', pointerEvents: 'auto'}
    : {position: 'relative', height: ROW, display: 'flex', alignItems: 'center', pointerEvents: 'auto'}

  const cta = (full = false) => (
    <button type="button" className="smn-cta" onClick={onStart} style={{height: full ? 48 : Math.min(ROW, COMPACT_H - 12), width: full ? '100%' : undefined}}>
      <span className="smn-cta-glow" aria-hidden="true" />
      <span>Start a Project</span>
    </button>
  )

  return (
    <div className="smn-shell">
      <div ref={rootRef} className="smn-root" style={{height: NAV_H}}>
        <style>{`
.smn-shell{position:fixed;top:0;left:0;right:0;z-index:40;pointer-events:none;padding-top:env(safe-area-inset-top,0px)}
.smn-root{position:relative;width:100%;pointer-events:none;font-family:var(--font-ui)}
.smn-root a,.smn-root button{-webkit-tap-highlight-color:transparent;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.smn-menu-btn:active,.smn-cta:active,.smn-mitem:active{transform:scale(.97)}
.smn-logo{display:flex;align-items:center;gap:8px;color:#121212;text-decoration:none;border-radius:8px;font-size:18px;font-weight:600;letter-spacing:-.035em;white-space:nowrap}
.smn-logo img{height:28px;width:auto;display:block}
.smn-logo b{font-weight:700}
.smn-link{position:relative;display:flex;align-items:center;height:38px;padding:0 18px;border-radius:999px;color:${COLORS.text};text-decoration:none;font-size:15px;letter-spacing:-.01em;white-space:nowrap}
.smn-link span{position:relative;opacity:.62;transition:opacity .14s ease,color .14s ease}
.smn-link[data-lit=true] span,.smn-link[aria-current] span{opacity:1}
.smn-link[aria-current] span{color:${COLORS.active}}
.smn-cta{position:relative;display:inline-flex;align-items:center;justify-content:center;padding:0 22px;border:0;border-radius:999px;background:${COLORS.button};color:${COLORS.buttonText};font:600 15px/1 var(--font-ui);letter-spacing:-.009em;cursor:pointer;overflow:hidden;isolation:isolate;white-space:nowrap}
.smn-cta-glow{position:absolute;inset:0;background:#fff;opacity:0;transition:opacity .18s ease;pointer-events:none}
.smn-cta:active .smn-cta-glow{opacity:.22}
.smn-cta span:last-child{position:relative}
.smn-menu-btn{width:44px;height:44px;border:0;border-radius:999px;background:${COLORS.button};position:relative;cursor:pointer;padding:0}
.smn-mitem{display:flex;align-items:center;min-height:48px;padding:14px 16px;border-radius:16px;color:${COLORS.text};text-decoration:none;font:500 18px/1.2 var(--font-ui);letter-spacing:-.015em}
.smn-mitem[aria-current]{background:${COLORS.hover};color:${COLORS.active}}
@media (hover:hover) and (pointer:fine){.smn-mitem:hover{background:${COLORS.hover}}.smn-cta:hover .smn-cta-glow{opacity:.14}}
@media (prefers-reduced-motion:reduce){.smn-cta-glow,.smn-link span,.smn-mitem{transition:none}}
        `}</style>
        <motion.div initial={false} animate={{y: 0, opacity: 1}} transition={fade} style={{position: 'absolute', inset: 0}}>
          <motion.nav
            aria-label="Primary"
            style={measured
              ? {position: 'absolute', inset: 0}
              : {position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: MAX_W, height: NAV_H, boxSizing: 'border-box', paddingLeft: PAD, paddingRight: PAD, display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center'}}
          >
            {measured && (
              <motion.div aria-hidden="true" initial={false} animate={{x: bar.x, y: barY, width: bar.w, height: barH}} transition={morph} style={{position: 'absolute', top: 0, left: 0, borderRadius: 999, pointerEvents: 'auto'}}>
                <motion.div initial={false} animate={{opacity: compact ? 1 : 0}} transition={morph} style={{position: 'absolute', inset: 0, borderRadius: 'inherit', background: COLORS.glass, backdropFilter: glass, WebkitBackdropFilter: glass, boxShadow: shadow + ', inset 0 0 0 1px ' + COLORS.border}} />
              </motion.div>
            )}
            <motion.div ref={logoRef} initial={false} animate={measured ? {x: logoX, y: rowY} : {x: 0, y: 0}} transition={morph} style={{...place(logoX), justifySelf: 'start'}}>
              <a className="smn-logo" href={homeHref} aria-label="Built by Vega, home" onClick={event => go(event, homeHref)}>
                <img src="blue.png" alt="" />
                <span>built by <b>vega</b></span>
              </a>
            </motion.div>
            {!isMobile && (
              <motion.div ref={linksRef} initial={false} animate={measured ? {x: linksX, y: rowY} : {x: 0, y: 0}} transition={morph} onMouseLeave={() => setHovered(null)} style={{...place(linksX), gap: 2, justifySelf: 'center'}}>
                <motion.span aria-hidden="true" initial={false} animate={{x: pill.x, width: pill.w, opacity: lit >= 0 ? 1 : 0}} transition={reduce || instant || pillJump ? {duration: 0} : {x: PILL, width: PILL, opacity: {duration: 0.16, ease: 'easeOut'}}} style={{position: 'absolute', left: 0, top: (ROW - 38) / 2, height: 38, borderRadius: 999, background: COLORS.hover, pointerEvents: 'none'}} />
                {links.map((item, i) => (
                  <a
                    key={item.href}
                    ref={el => { itemRefs.current[i] = el }}
                    className="smn-link"
                    href={item.href}
                    data-lit={lit === i ? 'true' : undefined}
                    aria-current={active === i ? 'location' : undefined}
                    onClick={event => go(event, item.href)}
                    onMouseEnter={() => { if (matchMedia('(hover: hover) and (pointer: fine)').matches) setHovered(i) }}
                    onFocus={() => setHovered(i)}
                    onBlur={() => setHovered(null)}
                  >
                    <span>{item.label}</span>
                  </a>
                ))}
              </motion.div>
            )}
            {!isMobile && (
              <motion.div ref={ctaRef} initial={false} animate={measured ? {x: ctaX, y: rowY} : {x: 0, y: 0}} transition={morph} style={{...place(ctaX), justifySelf: 'end'}}>
                {cta()}
              </motion.div>
            )}
            {isMobile && (
              <motion.div initial={false} animate={measured ? {x: menuX, y: rowY} : {x: 0, y: 0}} transition={morph} style={{...place(menuX), justifySelf: 'end'}}>
                <button type="button" className="smn-menu-btn" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls={menuId} onClick={() => setMenuOpen(open => !open)}>
                  {[0, 1].map(k => (
                    <motion.span key={k} initial={false} animate={menuOpen ? {y: 0, rotate: k === 0 ? 45 : -45} : {y: k === 0 ? -3.5 : 3.5, rotate: 0}} transition={reduce ? {duration: 0} : {duration: 0.35, ease: SOFT}} style={{position: 'absolute', left: 14, right: 14, top: '50%', height: 1.5, marginTop: -0.75, borderRadius: 2, background: '#fff'}} />
                  ))}
                </button>
              </motion.div>
            )}
          </motion.nav>
          <AnimatePresence>
            {isMobile && menuOpen && (
              <motion.div
                id={menuId}
                initial={reduce ? {opacity: 0} : {opacity: 0, y: -8, scale: 0.98}}
                animate={{opacity: 1, y: 0, scale: 1}}
                exit={reduce ? {opacity: 0} : {opacity: 0, y: -8, scale: 0.98}}
                transition={reduce ? {duration: 0} : {duration: 0.38, ease: SOFT}}
                style={{pointerEvents: 'auto', position: 'absolute', top: FLOAT + COMPACT_H + 8, left: 12, right: 12, boxSizing: 'border-box', padding: 8, borderRadius: 28, background: COLORS.menu, border: '1px solid ' + COLORS.border, boxShadow: shadow, backdropFilter: glass, WebkitBackdropFilter: glass, transformOrigin: 'top center', display: 'flex', flexDirection: 'column', gap: 2}}
              >
                {links.map((item, i) => (
                  <motion.a
                    key={item.href}
                    className="smn-mitem"
                    href={item.href}
                    aria-current={active === i ? 'location' : undefined}
                    initial={reduce ? false : {opacity: 0, y: -6}}
                    animate={{opacity: 1, y: 0}}
                    transition={reduce ? {duration: 0} : {delay: 0.05 + i * 0.04, duration: 0.35, ease: SOFT}}
                    onClick={event => { setMenuOpen(false); go(event, item.href) }}
                  >
                    {item.label}
                  </motion.a>
                ))}
                <motion.div initial={reduce ? false : {opacity: 0, y: -6}} animate={{opacity: 1, y: 0}} transition={reduce ? {duration: 0} : {delay: 0.05 + links.length * 0.04, duration: 0.35, ease: SOFT}} style={{padding: '6px 0 0'}}>
                  <button type="button" className="smn-cta" onClick={() => { setMenuOpen(false); onStart() }} style={{height: 48, width: '100%'}}>
                    <span className="smn-cta-glow" aria-hidden="true" />
                    <span>Start a Project</span>
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}
