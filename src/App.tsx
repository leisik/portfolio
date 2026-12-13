import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from './components/portfolio-ui'
import { ThemeToggle } from './components/ThemeToggle'
import { Link } from './components/navigation'
import { restorePosition, useLocation } from './components/route-state'
import { profile } from './data/profile'
import { projectsFor } from './data/projects'
import { content, format, type Language } from './data/language'
import { LanguageContext, useCopy } from './components/language-context'
import HomePage from './pages/HomePage'

const ProjectsPage = lazy(() => import('./pages/ProjectPages').then((module) => ({ default: module.ProjectsPage })))
const ProjectDetailsPage = lazy(() => import('./pages/ProjectPages').then((module) => ({ default: module.ProjectDetailsPage })))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const copyrightYear = new Date().getFullYear()
const sections = ['about', 'work', 'skills', 'contact'] as const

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
  const activeSection = pathname === '/' ? active : pathname.startsWith('/projects') ? 'work' : undefined
  const githubLink = <a className="header-github" href={profile.github}>GitHub <Icon name="up" size={15} /></a>

  useEffect(() => {
    if (pathname !== '/') return
    const targets = sections.flatMap((id) => {
      const element = document.getElementById(id)
      return element ? [{ id, element }] : []
    })
    const update = () => {
      const threshold = Math.max(header.current?.offsetHeight ?? 0, window.innerHeight * .42)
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

  const sectionLinks = sections.map((section) => (
    <Link key={section} href={`/#${section}`} aria-current={activeSection === section ? 'location' : undefined} onClick={(event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (menuOpen && menuToggle.current?.getClientRects().length) menuToggle.current.focus()
      setMenuUrl('')
    }}><span>{copy[section]}</span></Link>
  ))

  return <header ref={header} className="sticky-header" onKeyDown={(event) => {
    if (event.key === 'Escape' && menuOpen) {
      setMenuUrl('')
      menuToggle.current?.focus()
    }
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
        <div className="header-actions">
          <div className="language-switch" role="group" aria-label={copy.language}>
            <button type="button" lang="pl" aria-label="Polski" aria-pressed={language === 'pl'} onClick={() => onLanguageChange('pl')}>PL</button>
            <span aria-hidden="true">/</span>
            <button type="button" lang="en" aria-label="English" aria-pressed={language === 'en'} onClick={() => onLanguageChange('en')}>EN</button>
          </div>
          <ThemeToggle />
          {githubLink}
        </div>
      </div>
    </div>
  </header>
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

function initialLanguage(): Language {
  try {
    return localStorage.getItem('portfolio-language') === 'pl' ? 'pl' : 'en'
  } catch {
    return 'en'
  }
}

function updatePageMetadata(language: Language, title: string, description: string, notFound: boolean) {
  document.documentElement.lang = language
  document.title = `${title} · ${profile.name}`
  document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title)
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', description)

  const robots = document.head.querySelector('meta[name="robots"][data-not-found]')
  if (notFound && !robots) {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    meta.setAttribute('data-not-found', '')
    document.head.append(meta)
  } else if (!notFound) {
    robots?.remove()
  }
}

export default function App() {
  const [language, setLanguage] = useState(initialLanguage)
  const [backToTopPath, setBackToTopPath] = useState<string>()
  const previousLanguage = useRef(language)
  const copy = content[language]
  const projects = projectsFor(language)
  const url = useLocation()
  const pathname = url.split(/[?#]/)[0].replace(/\/$/, '') || '/'
  const project = projects.find((item) => pathname === `/projects/${item.slug}`)
  const notFound = !project && pathname !== '/' && pathname !== '/projects'
  const title = project?.title ?? (notFound ? copy.notFound.title : pathname === '/projects' ? copy.allProjects : copy.seoTitle)
  const description = project?.description ?? (notFound ? copy.notFound.description : format(copy.seoDescription, { name: profile.name }))

  useLayoutEffect(() => {
    updatePageMetadata(language, title, description, notFound)
  }, [language, title, description, notFound])

  useLayoutEffect(() => {
    if (previousLanguage.current === language) return
    previousLanguage.current = language
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const text = document.querySelectorAll<HTMLElement>(
      '.site-nav > a > span, main :is(h1, h2, h3, p, .all-projects, .button, .next-project strong, .next-project .eyebrow), .site-footer button',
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
    <main id="main-content" tabIndex={-1} key={pathname} className={notFound ? 'page-enter not-found-page' : 'page-enter'}>
      <Suspense fallback={<p className="frame route-loading" role="status">{copy.loading}</p>}>
        <RoutePosition url={url} pathname={pathname} onBackToTopChange={setBackToTopPath} />
        {pathname === '/' ? <HomePage projects={projects} /> : pathname === '/projects' ? <ProjectsPage projects={projects} /> : project ? <ProjectDetailsPage project={project} next={projects[(projects.indexOf(project) + 1) % projects.length]} /> : <NotFoundPage />}
      </Suspense>
    </main>
    <footer>
      {!notFound && <div className="footer-edge" aria-hidden="true" />}
      <div className="frame site-footer">
        <p>© {copyrightYear} {profile.name}</p>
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
