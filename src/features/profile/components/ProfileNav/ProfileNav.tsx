import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { PROFILE_SECTIONS, type ProfileSectionId } from '../../model/sections'
import styles from './ProfileNav.module.css'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Settings sub-nav: a sticky list with a gliding gold marker beside the sections from 1180px, and a sticky
 * scrolling row of pills under the top bar on smaller screens (the current pill is kept in view).
 */
export function ProfileNav() {
  const [active, setActive] = useState<ProfileSectionId>(PROFILE_SECTIONS[0].id)
  const listRef = useRef<HTMLUListElement>(null)
  const markerRef = useRef<HTMLLIElement>(null)
  // While a click scrolls the page, ignore the sections passing by on the way.
  const lockedUntil = useRef(0)

  useEffect(() => {
    const last = PROFILE_SECTIONS[PROFILE_SECTIONS.length - 1].id
    // The current section is the last one whose top has passed 30% of the screen (side-by-side cards count
    // in page order); at the very bottom it is the last section.
    const update = () => {
      if (performance.now() < lockedUntil.current) return
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) return setActive(last)
      const line = window.innerHeight * 0.3
      const tops = PROFILE_SECTIONS.map((section) => ({
        id: section.id,
        top: document.getElementById(section.id)?.getBoundingClientRect().top ?? Infinity,
      }))
      const passed = tops.filter((section) => section.top <= line)
      const current = passed.at(-1) ?? tops[0]!
      // Cards side by side share a row: keep whichever of the pair is already chosen (e.g. after a click).
      const row = new Set(tops.filter((section) => Math.abs(section.top - current.top) < 2).map((section) => section.id))
      setActive((previous) => (row.has(previous) ? previous : current.id))
    }
    let pending = 0
    const onScroll = () => {
      if (pending) return
      pending = window.setTimeout(() => {
        pending = 0
        update()
      }, 80)
    }
    // After a click's smooth scroll settles, check once more where the page actually is.
    const onScrollEnd = () => window.setTimeout(update, 50)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('scrollend', onScrollEnd)

    // A link such as /profile#security opens at that section once the page has drawn.
    const fromHash = PROFILE_SECTIONS.find((section) => `#${section.id}` === window.location.hash)?.id
    const timer = fromHash
      ? window.setTimeout(() => {
          lockedUntil.current = performance.now() + 600
          document.getElementById(fromHash)?.scrollIntoView({ block: 'start' })
          setActive(fromHash)
        }, 200)
      : undefined

    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(pending)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('scrollend', onScrollEnd)
    }
  }, [])

  // Desktop: move the gold marker to the current item. Phones: scroll the current pill into view.
  useLayoutEffect(() => {
    const list = listRef.current
    const link = list?.querySelector<HTMLElement>(`[data-id="${active}"]`)
    if (!list || !link) return
    const marker = markerRef.current
    if (marker) {
      marker.style.transform = `translateY(${link.offsetTop}px)`
      marker.style.height = `${link.offsetHeight}px`
    }
    if (list.scrollWidth > list.clientWidth) {
      const left = link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2
      list.scrollTo({ left: Math.max(0, left), behavior: reducedMotion() ? 'auto' : 'smooth' })
    }
  }, [active])

  const go = (id: ProfileSectionId, at: number) => {
    lockedUntil.current = at + 900
    document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
    window.history.replaceState(window.history.state, '', `#${id}`)
    setActive(id)
  }

  return (
    <nav className={styles.nav} aria-label="Profile sections">
      <ul ref={listRef} className={styles.list}>
        <li ref={markerRef} className={styles.marker} aria-hidden />
        {PROFILE_SECTIONS.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              data-id={section.id}
              className={cx(styles.link, active === section.id && styles.active)}
              aria-current={active === section.id ? 'location' : undefined}
              onClick={(event) => {
                event.preventDefault()
                go(section.id, event.timeStamp)
              }}
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
