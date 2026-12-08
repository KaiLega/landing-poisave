export function scrollToSection(sectionId: string, prefersReducedMotion: boolean) {
  const section = document.getElementById(sectionId)
  if (!section) return

  const focusTarget = section.querySelector<HTMLElement>('h1, h2, h3') ?? section
  if (!focusTarget.hasAttribute('tabindex')) focusTarget.tabIndex = -1
  focusTarget.focus({ preventScroll: true })

  window.scrollTo({
    top: window.scrollY + section.getBoundingClientRect().top,
    behavior: prefersReducedMotion ? 'instant' : 'smooth',
  })
}
