import { AlertTriangle, Database } from 'lucide-react'
import CodeBlock from '../components/CodeBlock'
import { CAPTURED_AT } from './catalog'
import { endpointAnchor } from './pages'

function MethodBadge() {
  return (
    <span
      className="text-xs font-semibold px-2 py-0.5 rounded-full shrink-0"
      style={{ backgroundColor: '#F0FDF4', color: '#15803D' }}
    >
      GET
    </span>
  )
}

function RequiredBadge({ required }) {
  return required ? (
    <span className="text-xs font-medium" style={{ color: '#B45309' }}>obrigatório</span>
  ) : (
    <span className="text-xs text-slate-400">opcional</span>
  )
}

function ParamTable({ params }) {
  if (!params?.length) return null
  return (
    <>
      <div className="md:hidden mt-3 flex flex-col gap-2">
        {params.map((param) => (
          <div
            key={`${param.in}-${param.name}`}
            className="rounded-xl border border-slate-200 px-3 py-3"
            style={{ backgroundColor: '#F8FAFC' }}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <code className="bg-white px-1.5 py-0.5 rounded text-xs border border-slate-200">{param.name}</code>
              <RequiredBadge required={param.required} />
            </div>
            <p className="text-xs text-slate-500 mt-2 mb-0">
              {param.in} · {param.type}
              {param.example ? (
                <>
                  {' · '}
                  <code className="bg-white px-1 py-0.5 rounded break-all">{param.example}</code>
                </>
              ) : null}
            </p>
            {param.desc ? (
              <p className="text-xs text-slate-600 mt-1 mb-0 leading-relaxed">{param.desc}</p>
            ) : null}
          </div>
        ))}
      </div>
      <div className="hidden md:block rounded-xl border border-slate-200 mt-3 overflow-x-auto">
        <table className="w-full text-sm border-collapse min-w-[40rem]">
          <caption className="sr-only">Parâmetros do endpoint</caption>
          <thead>
            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
              <th className="text-left px-4 py-2 font-semibold text-slate-700">Parâmetro</th>
              <th className="text-left px-4 py-2 font-semibold text-slate-700">Onde</th>
              <th className="text-left px-4 py-2 font-semibold text-slate-700">Tipo</th>
              <th className="text-left px-4 py-2 font-semibold text-slate-700">Obrigatório</th>
              <th className="text-left px-4 py-2 font-semibold text-slate-700">Exemplo</th>
              <th className="text-left px-4 py-2 font-semibold text-slate-700">Descrição</th>
            </tr>
          </thead>
          <tbody>
            {params.map((param) => (
              <tr key={`${param.in}-${param.name}`} className="border-b border-slate-100 last:border-0 align-top">
                <td className="px-4 py-2">
                  <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">{param.name}</code>
                </td>
                <td className="px-4 py-2 text-slate-500 text-xs">{param.in}</td>
                <td className="px-4 py-2 text-slate-600 text-xs">{param.type}</td>
                <td className="px-4 py-2"><RequiredBadge required={param.required} /></td>
                <td className="px-4 py-2">
                  {param.example ? (
                    <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs break-all">{param.example}</code>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
                <td className="px-4 py-2 text-slate-600 text-xs leading-relaxed">{param.desc || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function EndpointBlock({ endpoint }) {
  return (
    <div id={endpointAnchor(endpoint.path)} className="border-b border-slate-100 last:border-0 px-4 py-4 scroll-mt-24">
      <div className="flex items-start gap-3 flex-wrap">
        <MethodBadge />
        <code className="text-xs sm:text-sm font-mono text-slate-800 break-all">{endpoint.path}</code>
      </div>
      <p className="text-sm text-slate-600 mt-2 mb-0 leading-relaxed">{endpoint.description}</p>
      <ParamTable params={endpoint.params} />
    </div>
  )
}

function Limitations({ items }) {
  if (!items?.length) return null
  return (
    <div
      className="rounded-xl p-4 mt-6"
      style={{ backgroundColor: '#FFFBEB', border: '1px solid #FDE68A' }}
    >
      <div className="flex items-center gap-2 mb-2">
        <AlertTriangle size={16} style={{ color: '#B45309' }} aria-hidden="true" />
        <p className="text-sm font-semibold m-0" style={{ color: '#92400E' }}>Limitações conhecidas</p>
      </div>
      <ul className="m-0 pl-5 text-sm leading-relaxed" style={{ color: '#78350F' }}>
        {items.map((item) => (
          <li key={item} className="mb-1 last:mb-0">{item}</li>
        ))}
      </ul>
    </div>
  )
}

function RateNote() {
  return (
    <p className="text-xs text-slate-500 mt-4 mb-0">
      Limites deste prefixo: 30 pedidos/min por endereço IP sem chave; 300/min com cabeçalho{' '}
      <code className="bg-slate-100 px-1 py-0.5 rounded">X-API-Key</code>.
    </p>
  )
}

export function SectionHeading({ icon: Icon, headingLevel = 1, children }) {
  const headingClass = 'text-xl font-bold m-0'
  const headingStyle = { color: '#0F172A' }
  const heading = headingLevel === 2
    ? <h2 className={headingClass} style={headingStyle}>{children}</h2>
    : <h1 className={headingClass} style={headingStyle}>{children}</h1>
  return (
    <div className="flex items-center gap-2 mb-4">
      {Icon ? <Icon size={18} style={{ color: '#16A34A' }} aria-hidden="true" /> : null}
      {heading}
    </div>
  )
}

function dataSources(api) {
  if (api.sources?.length) return api.sources
  return api.source ? [api.source] : []
}

function SourceLinks({ api }) {
  return dataSources(api).map((src, index) => (
    <span key={src.url || src.entity}>
      {index > 0 ? <span className="text-slate-400"> · </span> : null}
      <a
        href={src.url}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium no-underline hover:underline"
        style={{ color: '#15803D' }}
      >
        {src.entity}
      </a>
    </span>
  ))
}

export function ApiBody({ api }) {
  return (
    <>
      <p className="text-slate-600 text-sm leading-relaxed mb-4">{api.description}</p>
      <p className="text-sm text-slate-600 mb-5">
        <span className="font-medium text-slate-700">Fonte dos dados: </span>
        <SourceLinks api={api} />
        <span className="text-slate-400"> · </span>
        <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">{api.prefix}</code>
        {api.version ? (
          <>
            <span className="text-slate-400"> · </span>
            <span className="text-slate-500">v{api.version}</span>
          </>
        ) : null}
      </p>

      <div className="rounded-2xl overflow-hidden border border-slate-200 mb-6">
        {api.endpoints.map((endpoint) => (
          <EndpointBlock key={endpoint.path} endpoint={endpoint} />
        ))}
      </div>

      <p className="text-sm font-medium text-slate-700 mb-2">Exemplo de pedido</p>
      <CodeBlock code={api.curl} language="bash" label="cURL" />
      <p className="text-sm font-medium text-slate-700 mb-2 mt-5">
        Resposta real ({api.capturedAt || CAPTURED_AT})
      </p>
      <CodeBlock code={api.response} language="json" label={api.responseLabel || '200 OK'} />
      <RateNote />
      <Limitations items={api.limitations} />
    </>
  )
}

export function ApiPage({ api }) {
  return (
    <>
      <SectionHeading icon={Database}>{api.title}</SectionHeading>
      <ApiBody api={api} />
    </>
  )
}
