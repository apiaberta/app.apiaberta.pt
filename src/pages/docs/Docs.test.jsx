import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import DocsLayout from './DocsLayout'
import DocsArticle from './DocsArticle'
import { DOC_PAGES } from '../../docs/pages'
import { NAV } from '../../docs/catalog'

function renderDocs(entry) {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/docs" element={<DocsLayout />}>
          <Route index element={<DocsArticle />} />
          <Route path=":slug" element={<DocsArticle />} />
        </Route>
      </Routes>
    </MemoryRouter>
  )
}

describe('docs routes', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn()
    Element.prototype.scrollIntoView = vi.fn()
  })

  afterEach(() => {
    document.title = ''
  })

  it('renders the overview at /docs', () => {
    renderDocs('/docs')
    expect(screen.getByRole('heading', { name: 'Referência da API Aberta' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Começar' })).toBeInTheDocument()
    expect(document.title).toMatch(/Começar/)
  })

  it('renders each API and intro page from the original sections', async () => {
    for (const item of NAV) {
      const slug = item.href.slice(1)
      const path = slug === 'comecar' ? '/docs' : `/docs/${slug}`
      const { unmount } = renderDocs(path)
      expect(screen.getByRole('navigation', { name: 'Índice da documentação' })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: item.label })).toHaveAttribute('href', path)
      unmount()
    }
  }, 15000)

  it('loads /docs/geo directly with geography content', () => {
    renderDocs('/docs/geo')
    expect(screen.getByRole('heading', { name: /Dados geográficos/ })).toBeInTheDocument()
    expect(screen.getByText('/v1/geo/postal/:code')).toBeInTheDocument()
    expect(document.title).toMatch(/Dados geográficos/)
  })

  it('redirects legacy /docs#geo to /docs/geo', async () => {
    renderDocs('/docs#geo')
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Dados geográficos/ })).toBeInTheDocument()
    })
    expect(screen.getByText('/v1/geo/districts')).toBeInTheDocument()
  })

  it('keeps /docs#comecar on the overview', async () => {
    renderDocs('/docs#comecar')
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Começar' })).toBeInTheDocument()
    })
  })

  it('redirects every original hash to the matching route', async () => {
    for (const item of NAV.filter((entry) => entry.href !== '#comecar')) {
      const slug = item.href.slice(1)
      const { unmount } = renderDocs(`/docs#${slug}`)
      await waitFor(() => {
        expect(screen.getByRole('link', { name: item.label })).toHaveAttribute('aria-current', 'page')
      })
      unmount()
    }
  }, 15000)

  it('highlights the active sidebar item', () => {
    renderDocs('/docs/fuel')
    const nav = screen.getByRole('navigation', { name: 'Índice da documentação' })
    expect(within(nav).getByRole('link', { name: 'Combustíveis (DGEG)' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Geografia' })).not.toHaveAttribute('aria-current')
  })

  it('shows previous and next links', () => {
    renderDocs('/docs/autenticacao')
    expect(screen.getByRole('link', { name: /Anterior.*Começar/ })).toHaveAttribute('href', '/docs')
    expect(screen.getByRole('link', { name: /Seguinte.*Limites/ })).toHaveAttribute('href', '/docs/limites')
  })

  it('opens the command palette with the search bar and Ctrl+K', async () => {
    const user = userEvent.setup()
    renderDocs('/docs')
    await user.click(screen.getAllByRole('button', { name: /Pesquisar na documentação/i })[0])
    const dialog = screen.getByRole('dialog', { name: 'Pesquisar na documentação' })
    expect(dialog).toHaveAttribute('data-command-palette', 'docs')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.keyboard('{Control>}k{/Control}')
    expect(screen.getByRole('dialog', { name: 'Pesquisar na documentação' })).toBeInTheDocument()
  })

  it('searches endpoints and navigates to the page hash', async () => {
    const user = userEvent.setup()
    renderDocs('/docs')
    await user.click(screen.getAllByRole('button', { name: /Pesquisar na documentação/i })[0])
    await user.type(screen.getByRole('textbox', { name: 'Pesquisar na documentação' }), '/v1/geo/postal')
    await user.keyboard('{Enter}')
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Dados geográficos/ })).toBeInTheDocument()
    })
  })

  it('keeps every registered page reachable', () => {
    expect(DOC_PAGES.map((page) => page.path)).toEqual([
      '/docs',
      '/docs/autenticacao',
      '/docs/limites',
      '/docs/erros',
      '/docs/fuel',
      '/docs/ipma',
      '/docs/ipma-seismic',
      '/docs/base',
      '/docs/contracts',
      '/docs/ev',
      '/docs/ine',
      '/docs/anpc',
      '/docs/bdp',
      '/docs/geo',
      '/docs/nif',
      '/docs/prr',
      '/docs/pt2030',
      '/docs/dre',
      '/docs/nasafirms',
      '/docs/carris',
      '/docs/gtfs',
      '/docs/parlamento',
      '/docs/sns',
      '/docs/farmacias',
      '/docs/fundos-eu',
    ])
  })

  it('loads /docs/farmacias with Infarmed and Linha 1400 sources', () => {
    renderDocs('/docs/farmacias')
    expect(screen.getByRole('heading', { name: /Farmácias e Farmácias de Serviço/ })).toBeInTheDocument()
    expect(screen.getByText('/v1/farmacias/servico/:municipality')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /INFARMED/ })).toHaveAttribute(
      'href',
      'https://extranet.infarmed.pt/LicenciamentoMais-fo/pages/public/listaFarmacias.xhtml',
    )
    expect(screen.getByRole('link', { name: /Linha 1400/ })).toHaveAttribute('href', 'https://www.1400safe.pt/')
    expect(document.body.textContent).not.toMatch(/farmaciasdeservico\.net/i)
    const nav = screen.getByRole('navigation', { name: 'Índice da documentação' })
    expect(within(nav).getByRole('link', { name: 'Farmácias' })).toHaveAttribute('href', '/docs/farmacias')
    expect(within(nav).getByRole('link', { name: 'Farmácias' })).toHaveAttribute('aria-current', 'page')
    expect(document.title).toMatch(/Farmácias e Farmácias de Serviço/)
  })

  it('loads /docs/fundos-eu with AD&C and Recuperar Portugal sources', () => {
    renderDocs('/docs/fundos-eu')
    expect(screen.getByRole('heading', { name: /Fundos Europeus/ })).toBeInTheDocument()
    expect(screen.getByText('/v1/fundos-eu/beneficiarios/:nif')).toBeInTheDocument()
    expect(screen.getByText('/v1/fundos-eu/stats')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Portugal 2020/ })).toHaveAttribute(
      'href',
      'https://dados.gov.pt/datasets/datasets-do-portugal-2020',
    )
    expect(screen.getByRole('link', { name: /PRR projectos/ })).toHaveAttribute(
      'href',
      'https://dados.gov.pt/datasets/dataset-estrutura-de-missao-prr-projetos-2',
    )
    const nav = screen.getByRole('navigation', { name: 'Índice da documentação' })
    expect(within(nav).getByRole('link', { name: 'Fundos Europeus' })).toHaveAttribute('href', '/docs/fundos-eu')
    expect(within(nav).getByRole('link', { name: 'Fundos Europeus' })).toHaveAttribute('aria-current', 'page')
    expect(document.title).toMatch(/Fundos Europeus/)
    expect(document.body.textContent).toMatch(/627682/)
    expect(document.body.textContent).toMatch(/Resposta real \(29 de dezembro de 2026\)/)
  })
})
