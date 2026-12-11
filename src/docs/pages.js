import { APIS, NAV } from './catalog'

export const INTRO_SLUGS = ['comecar', 'autenticacao', 'limites', 'erros']

function navLabel(slug) {
  return NAV.find((item) => item.href === `#${slug}`)?.label
}

function flattenApiPages() {
  const pages = []
  for (const api of APIS) {
    const { extraSections, ...rest } = api
    const related = (extraSections || []).map((extra) => ({
      slug: extra.id,
      path: `/docs/${extra.id}`,
      title: navLabel(extra.id) || extra.title,
    }))
    pages.push({
      slug: api.id,
      path: `/docs/${api.id}`,
      title: navLabel(api.id) || api.title,
      heading: api.title,
      group: 'apis',
      api: rest,
      related,
    })
    for (const extra of extraSections || []) {
      pages.push({
        slug: extra.id,
        path: `/docs/${extra.id}`,
        title: navLabel(extra.id) || extra.title,
        heading: extra.title,
        group: 'apis',
        api: extra,
        related: [{
          slug: api.id,
          path: `/docs/${api.id}`,
          title: navLabel(api.id) || api.title,
        }],
      })
    }
  }
  return pages
}

export const DOC_PAGES = [
  ...INTRO_SLUGS.map((slug) => ({
    slug,
    path: slug === 'comecar' ? '/docs' : `/docs/${slug}`,
    title: navLabel(slug),
    heading: navLabel(slug),
    group: 'introducao',
    api: null,
    related: [],
  })),
  ...flattenApiPages(),
]

export const DOC_GROUPS = [
  {
    id: 'introducao',
    label: 'Introdução',
    pages: DOC_PAGES.filter((page) => page.group === 'introducao'),
  },
  {
    id: 'apis',
    label: 'APIs',
    pages: DOC_PAGES.filter((page) => page.group === 'apis'),
  },
]

export const DOC_PAGE_BY_SLUG = Object.fromEntries(DOC_PAGES.map((page) => [page.slug, page]))

export const HASH_TO_PATH = Object.fromEntries(DOC_PAGES.map((page) => [page.slug, page.path]))

export function getPageBySlug(slug) {
  if (!slug || slug === 'comecar') return DOC_PAGE_BY_SLUG.comecar
  return DOC_PAGE_BY_SLUG[slug] || null
}

export function getPageByPath(pathname) {
  if (pathname === '/docs' || pathname === '/docs/') return DOC_PAGE_BY_SLUG.comecar
  const match = pathname.match(/^\/docs\/([^/]+)\/?$/)
  if (!match) return null
  return getPageBySlug(match[1])
}

export function neighbours(slug) {
  const index = DOC_PAGES.findIndex((page) => page.slug === slug)
  if (index < 0) return { prev: null, next: null }
  return {
    prev: DOC_PAGES[index - 1] || null,
    next: DOC_PAGES[index + 1] || null,
  }
}

export function endpointAnchor(path) {
  return path
    .replace(/^\//, '')
    .replace(/[/:]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export function documentTitle(page) {
  if (!page) return 'Documentação — API Aberta'
  return `${page.heading || page.title} — Documentação · API Aberta`
}

export function legacyHashPath(pathname, hash) {
  if (pathname !== '/docs' && pathname !== '/docs/') return null
  const slug = (hash || '').replace(/^#/, '')
  if (!slug) return null
  return HASH_TO_PATH[slug] || null
}

function haystackFor(page, extra = '') {
  const sources = (page.api?.sources || (page.api?.source ? [page.api.source] : []))
    .map((src) => `${src.entity || ''} ${src.url || ''}`)
    .join(' ')
  return `${page.title} ${page.heading || ''} ${page.slug} ${page.api?.prefix || ''} ${page.api?.description || ''} ${sources} ${extra}`.toLowerCase()
}

export function buildSearchIndex(pages = DOC_PAGES) {
  const items = []
  for (const page of pages) {
    items.push({
      id: `page:${page.slug}`,
      type: 'page',
      title: page.heading || page.title,
      subtitle: page.group === 'apis' ? 'API' : 'Introdução',
      to: page.path,
      haystack: haystackFor(page),
    })
    for (const endpoint of page.api?.endpoints || []) {
      items.push({
        id: `endpoint:${page.slug}:${endpoint.path}`,
        type: 'endpoint',
        title: endpoint.path,
        subtitle: page.title,
        to: `${page.path}#${endpointAnchor(endpoint.path)}`,
        haystack: `${endpoint.path} ${endpoint.description || ''} ${page.title} ${page.heading || ''}`.toLowerCase(),
      })
    }
  }
  return items
}

export const SEARCH_INDEX = buildSearchIndex()

export function shortcutLabel(platform = typeof navigator !== 'undefined' ? navigator.platform : '') {
  return /Mac|iPhone|iPad|iPod/i.test(platform || '') ? '⌘K' : 'Ctrl+K'
}

export function searchDocs(query, index = SEARCH_INDEX, limit = 12) {
  const q = query.trim().toLowerCase()
  if (!q) {
    return index.filter((item) => item.type === 'page').slice(0, limit)
  }
  const tokens = q.split(/\s+/).filter(Boolean)
  const scored = []
  for (const item of index) {
    let score = 0
    const title = item.title.toLowerCase()
    if (title === q) score += 50
    if (title.startsWith(q)) score += 24
    if (title.includes(q)) score += 16
    if (item.haystack.includes(q)) score += 10
    if (item.type === 'endpoint' && item.title.toLowerCase().includes(q)) score += 18
    for (const token of tokens) {
      if (item.haystack.includes(token)) score += 3
    }
    if (score > 0) scored.push({ item, score })
  }
  scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title, 'pt'))
  return scored.slice(0, limit).map((entry) => entry.item)
}
