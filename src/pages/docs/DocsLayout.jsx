import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { BookOpen, ChevronLeft, ChevronRight, ExternalLink, Menu, Search, X } from 'lucide-react'
import { CAPTURED_AT } from '../../docs/catalog'
import {
  DOC_GROUPS,
  documentTitle,
  getPageByPath,
  legacyHashPath,
  neighbours,
  shortcutLabel,
} from '../../docs/pages'
import CommandPalette from './CommandPalette'

const DEFAULT_TITLE = 'API Aberta — Developer Portal'

function SearchTrigger({ onOpen, compact = false }) {
  const hint = shortcutLabel()
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`flex items-center gap-2 w-full rounded-xl border border-slate-200 bg-white text-left text-sm text-slate-500 hover:border-green-300 hover:bg-green-50/40 transition-colors cursor-pointer ${compact ? 'px-3 py-2' : 'px-3 py-2.5'}`}
    >
      <Search size={15} className="text-slate-400 shrink-0" aria-hidden="true" />
      <span className="flex-1 truncate">Pesquisar na documentação</span>
      <kbd className="hidden sm:inline text-[10px] font-semibold px-1.5 py-0.5 rounded border border-slate-200 text-slate-400 shrink-0">
        {hint}
      </kbd>
    </button>
  )
}

function DocsNav({ onNavigate }) {
  const location = useLocation()
  return (
    <nav aria-label="Índice da documentação" className="flex flex-col gap-5">
      {DOC_GROUPS.map((group) => (
        <div key={group.id}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-2 text-slate-400 px-3">
            {group.label}
          </p>
          <ol className="list-none p-0 m-0 flex flex-col gap-0.5">
            {group.pages.map((page) => {
              const current = location.pathname === page.path
                || (page.slug === 'comecar' && (location.pathname === '/docs' || location.pathname === '/docs/'))
              return (
                <li key={page.slug}>
                  <NavLink
                    to={page.path}
                    end={page.slug === 'comecar'}
                    onClick={onNavigate}
                    aria-current={current ? 'page' : undefined}
                    className={`block text-sm no-underline rounded-lg px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 ${current ? '' : 'hover:bg-slate-100'}`}
                    style={{
                      color: current ? '#15803D' : '#475569',
                      fontWeight: current ? 600 : 500,
                      backgroundColor: current ? '#F0FDF4' : 'transparent',
                      boxShadow: current ? 'inset 2px 0 0 0 #16A34A' : 'none',
                    }}
                  >
                    {page.title}
                  </NavLink>
                </li>
              )
            })}
          </ol>
        </div>
      ))}
    </nav>
  )
}

function PrevNext({ page }) {
  if (!page) return null
  const { prev, next } = neighbours(page.slug)
  if (!prev && !next) return null
  return (
    <nav
      aria-label="Páginas seguintes"
      className="mt-12 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3"
    >
      {prev ? (
        <Link
          to={prev.path}
          className="flex items-start gap-2 rounded-xl border border-slate-200 px-4 py-3 no-underline hover:border-green-300 hover:bg-green-50/50 transition-colors"
        >
          <ChevronLeft size={16} className="mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>
            <span className="block text-[11px] uppercase tracking-wider text-slate-400">Anterior</span>
            <span className="block text-sm font-medium text-slate-800">{prev.title}</span>
          </span>
        </Link>
      ) : <span />}
      {next ? (
        <Link
          to={next.path}
          className="flex items-start gap-2 rounded-xl border border-slate-200 px-4 py-3 no-underline hover:border-green-300 hover:bg-green-50/50 transition-colors sm:text-right sm:flex-row-reverse"
        >
          <ChevronRight size={16} className="mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>
            <span className="block text-[11px] uppercase tracking-wider text-slate-400">Seguinte</span>
            <span className="block text-sm font-medium text-slate-800">{next.title}</span>
          </span>
        </Link>
      ) : null}
    </nav>
  )
}

function SourceCta({ capturedAt = CAPTURED_AT }) {
  return (
    <div
      className="rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center gap-4 mt-10"
      style={{ backgroundColor: '#0F172A', border: '1px solid #1E293B' }}
    >
      <div className="flex-1">
        <h3 className="font-semibold text-white mb-1 text-base">Código-fonte dos connectors</h3>
        <p className="text-sm m-0" style={{ color: '#94A3B8' }}>
          Rotas e parâmetros desta página vêm dos repositórios em github.com/apiaberta. Respostas capturadas em {capturedAt}.
        </p>
      </div>
      <a
        href="https://github.com/apiaberta"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold no-underline flex-shrink-0 transition-opacity hover:opacity-90"
        style={{ backgroundColor: '#16A34A', color: 'white' }}
      >
        Ver no GitHub
        <ExternalLink size={14} aria-hidden="true" />
      </a>
    </div>
  )
}

export default function DocsLayout() {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)

  const hashRedirect = legacyHashPath(location.pathname, location.hash)
  const page = getPageByPath(location.pathname)

  useEffect(() => {
    document.title = documentTitle(page)
    return () => {
      document.title = DEFAULT_TITLE
    }
  }, [page])

  useEffect(() => {
    function onKey(event) {
      const isPalette = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'
      if (!isPalette) return
      event.preventDefault()
      setPaletteOpen((open) => !open)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useLayoutEffect(() => {
    if (hashRedirect) return
    const hash = location.hash.replace(/^#/, '')
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash))
      if (el) {
        el.scrollIntoView({ block: 'start' })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [location.pathname, location.hash, hashRedirect])

  if (hashRedirect && (hashRedirect !== location.pathname || location.hash)) {
    return <Navigate to={{ pathname: hashRedirect, hash: '', search: '' }} replace />
  }
  if (location.pathname === '/docs/comecar' || location.pathname === '/docs/comecar/') {
    return <Navigate to="/docs" replace />
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FAFAFA' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12">
        <div className="mb-6 md:mb-8">
          <div className="flex items-center gap-2">
            <BookOpen size={20} style={{ color: '#16A34A' }} aria-hidden="true" />
            <span className="text-sm font-medium text-green-700">Documentação</span>
          </div>
        </div>

        <div className="lg:hidden mb-6 flex flex-col gap-3">
          <SearchTrigger onOpen={() => setPaletteOpen(true)} compact />
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium cursor-pointer border"
            style={{ backgroundColor: '#F0FDF4', borderColor: '#BBF7D0', color: '#15803D' }}
            aria-expanded={menuOpen}
            aria-controls="docs-mobile-nav"
          >
            <span className="flex items-center gap-2">
              {menuOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
              {menuOpen ? 'Fechar índice' : 'Índice da documentação'}
            </span>
            <span className="text-xs font-normal text-green-700/80">{page?.title}</span>
          </button>
          {menuOpen ? (
            <div
              id="docs-mobile-nav"
              className="rounded-2xl p-4"
              style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}
            >
              <DocsNav onNavigate={() => setMenuOpen(false)} />
            </div>
          ) : null}
        </div>

        <div className="flex gap-10 items-start">
          <aside className="hidden lg:flex w-64 shrink-0 sticky top-24 self-start max-h-[calc(100vh-7rem)] overflow-y-auto pr-2 flex-col gap-4">
            <SearchTrigger onOpen={() => setPaletteOpen(true)} />
            <DocsNav />
          </aside>

          <div className="flex-1 min-w-0">
            <Outlet />
            <SourceCta capturedAt={page?.api?.capturedAt} />
            <PrevNext page={page} />
          </div>
        </div>
      </div>

      {paletteOpen ? <CommandPalette onClose={() => setPaletteOpen(false)} /> : null}
    </div>
  )
}
