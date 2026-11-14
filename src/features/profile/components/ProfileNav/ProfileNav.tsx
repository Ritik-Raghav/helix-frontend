import { useEffect, useState } from 'react'
import { cx } from '@/lib/cx'
import { PROFILE_SECTIONS, type ProfileSectionId } from '../../model/sections'
import styles from './ProfileNav.module.css'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Settings sub-nav: a sticky list beside the sections on wide screens, a scrolling row of pills on phones. */
export function ProfileNav() {
  const [active, setActive] = useState<ProfileSectionId>(PROFILE_SECTIONS[0].id)

  useEffect(() => {
    const elements = PROFILE_SECTIONS.map((section) => document.getElementById(section.id)).filter(
      (element): element is HTMLElement => element !== null,
    )
    if (!elements.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id as ProfileSectionId)
      },
      { rootMargin: '-20% 0px -65% 0px' },
    )
    elements.forEach((element) => observer.observe(element))
    const last = PROFILE_SECTIONS[PROFILE_SECTIONS.length - 1].id
    const onScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) setActive(last)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const go = (id: ProfileSectionId) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
    window.history.replaceState(window.history.state, '', `#${id}`)
    setActive(id)
  }

  return (
    <nav className={styles.nav} aria-label="Profile sections">
      <ul className={styles.list}>
        {PROFILE_SECTIONS.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className={cx(styles.link, active === section.id && styles.active)}
              aria-current={active === section.id ? 'location' : undefined}
              onClick={(event) => {
                event.preventDefault()
                go(section.id)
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
