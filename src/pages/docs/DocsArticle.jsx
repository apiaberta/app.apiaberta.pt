import { Link, useParams } from 'react-router-dom'
import { AutenticacaoPage, ComecarPage, ErrosPage, LimitesPage } from '../../docs/IntroPages'
import { ApiPage } from '../../docs/ApiReference'
import { getPageBySlug } from '../../docs/pages'

const INTRO = {
  comecar: ComecarPage,
  autenticacao: AutenticacaoPage,
  limites: LimitesPage,
  erros: ErrosPage,
}

export default function DocsArticle() {
  const { slug } = useParams()
  const page = getPageBySlug(slug)

  if (!page) {
    return (
      <section>
        <h2 className="text-xl font-bold" style={{ color: '#0F172A' }}>Página não encontrada</h2>
        <p className="text-slate-600 text-sm leading-relaxed">
          Esta secção não existe na documentação.
        </p>
        <Link to="/docs" className="text-sm font-medium no-underline hover:underline" style={{ color: '#15803D' }}>
          Voltar a Começar
        </Link>
      </section>
    )
  }

  const Intro = INTRO[page.slug]
  return (
    <article>
      {Intro ? <Intro /> : <ApiPage api={page.api} />}
      {page.related?.length ? (
        <p className="text-sm text-slate-600 mt-8 mb-0">
          Ver também:{' '}
          {page.related.map((rel, index) => (
            <span key={rel.slug}>
              {index > 0 ? ', ' : null}
              <Link to={rel.path} className="font-medium no-underline hover:underline" style={{ color: '#15803D' }}>
                {rel.title}
              </Link>
            </span>
          ))}
        </p>
      ) : null}
    </article>
  )
}
