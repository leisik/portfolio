import { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Icon } from './components/portfolio-ui'
import { ThemeToggle } from './components/ThemeToggle'
import { Link } from './components/navigation'
import { restorePosition, useLocation } from './components/route-state'
import { profile } from './data/profile'
import { projectPath, projectsFor, projectsPath } from './data/projects'
import { content, type Language } from './data/language'
import { updatePageMetadata } from './components/page-metadata'
import { pagePath } from './data/seo'
import { LanguageContext, useCopy } from './components/language-context'
import { initialLanguage } from './components/initial-language'
import HomePage from './pages/HomePage'
import { ProjectDetailsPage, ProjectsPage } from './pages/ProjectPages'

// Only the 404 page is loaded on demand. The homepage and project pages are in the first bundle, so they can be
// prerendered into the HTML and never show a loading state.
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const copyrightYear = new Date().getFullYear()
const sections = ['about', 'work', 'skills', 'contact'] as const

function LanguageSwitch({ language, onLanguageChange }: { language: Language; onLanguageChange: (language: Language) => void }) {
  const copy = useCopy()
  return <div className="language-switch" role="group" aria-label={copy.language}>
    <button type="button" lang="pl" aria-label="PL, Polski" aria-pressed={language === 'pl'} onClick={() => onLanguageChange('pl')}>PL</button>
    <span aria-hidden="true">/</span>
    <button type="button" lang="en" aria-label="EN, English" aria-pressed={language === 'en'} onClick={() => onLanguageChange('en')}>EN</button>
  </div>
}

function Navbar({ pathname, url, language, onLanguageChange }: {
  pathname: string
  url: string
  language: Language
  onLanguageChange: (language: Language) => void
}) {
  const copy = useCopy()
  const [menuUrl, setMenuUrl] = useState('')
  const [active, setActive] = useState<(typeof sections)[number]>(sections[0])
  const header = useRef<HTMLElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const menuToggle = useRef<HTMLButtonElement>(null)
  const menuOpen = menuUrl === url
  const activeSection = pathname === '/' ? active : pathname.startsWith(projectsPath) ? 'work' : undefined
  const githubLink = <a className="header-github" href={profile.github}>GitHub <Icon name="up" size={15} /></a>

  useEffect(() => {
    if (pathname !== '/') return
    const targets = sections.flatMap((id) => {
      const element = document.getElementById(id)
      return element ? [{ id, element }] : []
    })
    const update = () => {
      // Starts at the header and grows with scroll, so a short hero doesn't activate Work at the top of the page.
      const headerHeight = header.current?.offsetHeight ?? 0
      const threshold = Math.max(headerHeight, Math.min(headerHeight + window.scrollY, window.innerHeight * .42))
      const current = targets.findLast(({ element }) => element.getBoundingClientRect().top <= threshold)
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
      setActive(atBottom ? 'contact' : current?.id ?? sections[0])
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const observer = new ResizeObserver(update)
    targets.forEach(({ element }) => observer.observe(element))
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [pathname])

  useLayoutEffect(() => {
    const nav = navRef.current
    const link = nav?.querySelector<HTMLElement>('[aria-current]')
    if (!nav || !link) return

    const mobile = matchMedia('(max-width: 960px)')
    const placeIndicator = () => {
      if (mobile.matches) return
      nav.style.setProperty('--indicator-x', `${link.offsetLeft}px`)
      nav.style.setProperty('--indicator-width', `${link.offsetWidth}px`)
    }
    placeIndicator()
    const observer = new ResizeObserver(placeIndicator)
    observer.observe(nav)
    Array.from(nav.children).forEach((item) => {
      if (item instanceof HTMLAnchorElement) observer.observe(item)
    })
    return () => observer.disconnect()
  }, [activeSection, language])

  useEffect(() => {
    if (!menuOpen) return
    function closeWhenFocusLeaves(event: FocusEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenuUrl('')
    }
    document.addEventListener('focusin', closeWhenFocusLeaves)
    return () => document.removeEventListener('focusin', closeWhenFocusLeaves)
  }, [menuOpen])

  function dismissMenu() {
    setMenuUrl('')
    menuToggle.current?.focus({ preventScroll: true })
  }

  const sectionLinks = sections.map((section) => (
    <Link key={section} href={`/#${section}`} aria-current={activeSection === section ? 'location' : undefined} onClick={(event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (menuOpen && menuToggle.current?.getClientRects().length) menuToggle.current.focus()
      setMenuUrl('')
    }}><span>{copy[section]}</span></Link>
  ))

  return <>
    {menuOpen && <div className="mobile-nav-backdrop" aria-hidden="true" onClick={dismissMenu} />}
    <header ref={header} className="sticky-header" onKeyDown={(event) => {
      if (event.key === 'Escape' && menuOpen) dismissMenu()
    }}>
      <div className="site-header frame">
        <Link href="/" className="brand" onClick={() => setMenuUrl('')}>
          <span className="brand-name">{profile.name}<span className="brand-dot">.</span></span>
          <span className="brand-subtitle">{copy.navSubtitle}</span>
        </Link>
        <button ref={menuToggle} className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="navigation-panel" aria-label={menuOpen ? copy.closeMenu : copy.openMenu} onClick={() => setMenuUrl(menuOpen ? '' : url)}><Icon name={menuOpen ? 'close' : 'menu'} size={20} /></button>
        <div className="navigation-panel" id="navigation-panel" data-open={menuOpen || undefined}>
          <nav ref={navRef} className="site-nav" aria-label={copy.navigation}>
            <span className="nav-indicator" hidden={!activeSection} aria-hidden="true" />
            {sectionLinks}
            {githubLink}
          </nav>
          <div className="menu-settings">
            <LanguageSwitch language={language} onLanguageChange={onLanguageChange} />
            <ThemeToggle />
          </div>
        </div>
        <div className="header-actions">
          <LanguageSwitch language={language} onLanguageChange={onLanguageChange} />
          <ThemeToggle />
          {githubLink}
        </div>
      </div>
    </header>
  </>
}

function RoutePosition({ url, pathname, onBackToTopChange }: {
  url: string
  pathname: string
  onBackToTopChange: (path?: string) => void
}) {
  useLayoutEffect(() => restorePosition(url), [url])

  useLayoutEffect(() => {
    const firstSection = document.querySelector('[data-back-to-top-after]')
    if (!firstSection) return

    const header = document.querySelector<HTMLElement>('.sticky-header')
    const mobile = matchMedia('(max-width: 960px)')
    const update = () => {
      const passed = mobile.matches && firstSection.getBoundingClientRect().bottom <= (header?.offsetHeight ?? 0)
      onBackToTopChange(passed ? pathname : undefined)
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(firstSection)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [pathname, onBackToTopChange])

  return null
}

/** The prerendered pages are English, so `prerenderUrl` also means English. */
export default function App({ prerenderUrl }: { prerenderUrl?: string }) {
  const [language, setLanguage] = useState<Language>(() => prerenderUrl ? 'en' : initialLanguage())
  const [backToTopPath, setBackToTopPath] = useState<string>()
  const previousLanguage = useRef(language)
  const copy = content[language]
  const url = useLocation(prerenderUrl)
  const pathname = pagePath(url)
  const projects = useMemo(() => projectsFor(language), [language])
  const projectIndex = projects.findIndex((item) => pathname === projectPath(item.slug))
  const project = projects[projectIndex]
  const notFound = !project && pathname !== '/' && pathname !== projectsPath

  // Navigation remounts <main>, so move focus into the new page. Hash links keep their own target.
  const previousPath = useRef(pathname)
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    if (url.includes('#')) return
    document.getElementById('main-content')?.focus({ preventScroll: true })
  }, [pathname, url])

  useLayoutEffect(() => {
    updatePageMetadata(language, pathname, project)
  }, [language, pathname, project])

  useLayoutEffect(() => {
    if (previousLanguage.current === language) return
    previousLanguage.current = language
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const text = document.querySelectorAll<HTMLElement>(
      '.site-nav > a > span, main :is(h1, h2, h3, p, .all-projects, .button, .project-nav-link strong, .project-nav-link .eyebrow), .site-footer button',
    )
    const animations = Array.from(text)
      .filter((element) => {
        const { top, bottom } = element.getBoundingClientRect()
        return bottom > 0 && top < window.innerHeight
      })
      .map((element) => element.animate(
        [{ opacity: 0.35, translate: '0 4px' }, { opacity: 1, translate: '0 0' }],
        { duration: 280, easing: 'cubic-bezier(.2,.7,.25,1)' },
      ))

    return () => animations.forEach((animation) => animation.cancel())
  }, [language])

  function changeLanguage(next: Language) {
    setLanguage(next)
    try {
      localStorage.setItem('portfolio-language', next)
    } catch {
      // The selected language still applies for this visit.
    }
  }

  return <LanguageContext value={language}>
    <a className="skip-link button button-dark" href="#main-content">{copy.skip}</a>
    <Navbar pathname={pathname} url={url} language={language} onLanguageChange={changeLanguage} />
    <main id="main-content" tabIndex={-1} key={pathname} className={notFound ? 'page-enter not-found-page' : pathname === '/' ? undefined : 'page-enter'}>
      <Suspense fallback={<p className="frame route-loading" role="status">{copy.loading}</p>}>
        <RoutePosition url={url} pathname={pathname} onBackToTopChange={setBackToTopPath} />
        {pathname === '/' ? <HomePage projects={projects} /> : pathname === projectsPath ? <ProjectsPage projects={projects} /> : project ? <ProjectDetailsPage project={project} projects={projects} previous={projects[projectIndex - 1]} next={projects[projectIndex + 1]} /> : <NotFoundPage />}
      </Suspense>
    </main>
    <footer>
      <div className="frame site-footer">
        <p suppressHydrationWarning>© {copyrightYear} {profile.name}</p>
        <div className="footer-socials">
          {profile.github && <a href={profile.github} aria-label="GitHub"><Icon name="github" /></a>}
          {profile.linkedin && <a href={profile.linkedin} aria-label="LinkedIn"><Icon name="linkedin" /></a>}
        </div>
        <button
          type="button"
          className="back-to-top all-projects inline-flex items-center gap-2"
          aria-label={copy.top}
          data-visible={backToTopPath === pathname || undefined}
          onClick={(event) => {
            if (event.detail === 0) document.getElementById('main-content')?.focus({ preventScroll: true })
            window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
          }}
        >
          <span>{copy.top}</span><Icon name="arrowUp" size={14} />
        </button>
      </div>
    </footer>
  </LanguageContext>
}
