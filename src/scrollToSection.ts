export function scrollToSection(sectionId: string, prefersReducedMotion: boolean) {
  const section = document.getElementById(sectionId)
  if (!section) return

  const focusTarget = section.querySelector<HTMLElement>('h1, h2, h3') ?? section
  if (!focusTarget.hasAttribute('tabindex')) focusTarget.tabIndex = -1
  focusTarget.focus({ preventScroll: true })

  const headerHeight = document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 0
  window.scrollTo({
    top: window.scrollY + section.getBoundingClientRect().top - headerHeight,
    behavior: prefersReducedMotion ? 'instant' : 'smooth',
  })
}
