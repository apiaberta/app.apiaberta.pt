import { describe, expect, it } from 'vitest'
import { NAV } from './catalog'
import {
  DOC_PAGES,
  HASH_TO_PATH,
  SEARCH_INDEX,
  endpointAnchor,
  getPageByPath,
  getPageBySlug,
  legacyHashPath,
  neighbours,
  searchDocs,
} from './pages'

describe('docs pages registry', () => {
  it('covers every legacy hash from the original NAV', () => {
    const slugs = NAV.map((item) => item.href.slice(1))
    expect(slugs.length).toBeGreaterThan(0)
    for (const slug of slugs) {
      expect(HASH_TO_PATH[slug], slug).toBeTruthy()
      expect(getPageBySlug(slug)?.slug).toBe(slug === 'comecar' ? 'comecar' : slug)
    }
  })

  it('maps overview to /docs and APIs to /docs/:slug', () => {
    expect(getPageByPath('/docs').path).toBe('/docs')
    expect(getPageByPath('/docs/geo').slug).toBe('geo')
    expect(getPageByPath('/docs/ipma-seismic').slug).toBe('ipma-seismic')
    expect(legacyHashPath('/docs', '#geo')).toBe('/docs/geo')
    expect(legacyHashPath('/docs', '#comecar')).toBe('/docs')
    expect(legacyHashPath('/docs', '#autenticacao')).toBe('/docs/autenticacao')
    expect(legacyHashPath('/docs/geo', '#v1-geo-postal-code')).toBeNull()
  })

  it('orders previous and next across groups', () => {
    expect(neighbours('comecar').next.slug).toBe('autenticacao')
    expect(neighbours('erros').next.group).toBe('apis')
    expect(neighbours(DOC_PAGES.at(-1).slug).next).toBeNull()
  })

  it('indexes titles and endpoint paths for search', () => {
    const postal = searchDocs('postal')
    expect(postal.some((item) => item.title.includes('/v1/geo/postal'))).toBe(true)
    const geo = searchDocs('geografia')
    expect(geo.some((item) => item.to === '/docs/geo')).toBe(true)
    const fuel = searchDocs('/v1/fuel/prices')
    expect(fuel[0].to).toContain('/docs/fuel')
    expect(endpointAnchor('/v1/geo/postal/:code')).toBe('v1-geo-postal-code')
    expect(SEARCH_INDEX.some((item) => item.type === 'endpoint')).toBe(true)
    const farmacias = searchDocs('farmácias')
    expect(farmacias.some((item) => item.to === '/docs/farmacias')).toBe(true)
    expect(searchDocs('infarmed').some((item) => item.to === '/docs/farmacias')).toBe(true)
    const servico = searchDocs('/v1/farmacias/servico')
    expect(servico.some((item) => item.to.includes('/docs/farmacias'))).toBe(true)
    expect(getPageByPath('/docs/farmacias').slug).toBe('farmacias')
    expect(neighbours('sns').next.slug).toBe('farmacias')
    expect(neighbours('farmacias').prev.slug).toBe('sns')
    expect(neighbours('farmacias').next.slug).toBe('fundos-eu')
    const fundos = searchDocs('fundos europeus')
    expect(fundos.some((item) => item.to === '/docs/fundos-eu')).toBe(true)
    expect(searchDocs('ad&c').some((item) => item.to === '/docs/fundos-eu')).toBe(true)
    const nifLookup = searchDocs('/v1/fundos-eu/beneficiarios/:nif')
    expect(nifLookup.some((item) => item.to.includes('/docs/fundos-eu'))).toBe(true)
    expect(getPageByPath('/docs/fundos-eu').slug).toBe('fundos-eu')
    expect(neighbours('fundos-eu').prev.slug).toBe('farmacias')
    expect(neighbours('fundos-eu').next).toBeNull()
  })
})
