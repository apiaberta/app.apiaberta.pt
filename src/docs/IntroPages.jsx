import { Shield, Zap } from 'lucide-react'
import CodeBlock from '../components/CodeBlock'
import { CAPTURED_AT } from './catalog'
import { SectionHeading } from './ApiReference'

const CURL_OPTIONAL_KEY = `curl "https://api.apiaberta.pt/v1/fuel/prices"
curl -H "X-API-Key: ak_a_sua_chave" "https://api.apiaberta.pt/v1/fuel/prices"`

const JS_FETCH = `const res = await fetch('https://api.apiaberta.pt/v1/fuel/prices')
const data = await res.json()
console.log(data)`

const RATE_LIMIT_429 = `{
  "error": "Too Many Requests",
  "message": "Rate limit exceeded. Upgrade your plan at apiaberta.pt",
  "statusCode": 429
}`

const RATE_LIMIT_HEADERS = `HTTP/1.1 200 OK
x-ratelimit-limit: 30
x-ratelimit-remaining: 24
x-ratelimit-reset: 11`

export function ComecarPage() {
  return (
    <section>
      <h1 className="text-3xl font-bold m-0" style={{ color: '#0F172A' }}>
        Referência da API Aberta
      </h1>
      <p className="text-slate-500 mt-2 mb-8 text-lg max-w-3xl">
        19 APIs públicas no host{' '}
        <a
          href="https://api.apiaberta.pt"
          className="font-medium no-underline hover:underline"
          style={{ color: '#15803D' }}
        >
          api.apiaberta.pt
        </a>
        , com respostas reais de {CAPTURED_AT}.
      </p>
      <SectionHeading icon={Zap} headingLevel={2}>Começar</SectionHeading>
      <div className="flex flex-col gap-4 text-slate-600 text-sm leading-relaxed">
        <p>
          URL:{' '}
          <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">https://api.apiaberta.pt</code>
          {' · '}
          <a
            href="https://api.apiaberta.pt/v1/status"
            className="font-medium no-underline hover:underline"
            style={{ color: '#15803D' }}
          >
            pedido GET /v1/status
          </a>
        </p>
        <ol className="list-decimal list-inside flex flex-col gap-2 pl-1">
          <li>Chame os dados sem chave.</li>
          <li>
            <a href="/" className="font-medium no-underline hover:underline" style={{ color: '#16A34A' }}>
              Crie uma conta
            </a>{' '}
            para 300 pedidos/min.
          </li>
          <li>
            Envie <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">X-API-Key</code> no cabeçalho.
          </li>
        </ol>
        <CodeBlock code={JS_FETCH} language="javascript" label="JavaScript" />
      </div>
    </section>
  )
}

export function AutenticacaoPage() {
  return (
    <section>
      <SectionHeading icon={Shield}>Autenticação</SectionHeading>
      <p className="text-slate-600 text-sm leading-relaxed mb-4">
        A chave é opcional nos 19 prefixos de dados. Sem{' '}
        <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">X-API-Key</code> o pedido
        conta para o limite do endereço de Internet Protocol (IP). Com chave, conta para o limite da chave.
        Rotas de conta, administração e webhooks exigem JWT ou chave.
      </p>
      <CodeBlock code={CURL_OPTIONAL_KEY} language="bash" label="cURL" />
    </section>
  )
}

export function LimitesPage() {
  return (
    <section>
      <SectionHeading>Limites de pedidos</SectionHeading>
      <p className="text-slate-600 text-sm leading-relaxed mb-6">
        Limite global de 1 minuto: por endereço IP sem chave, por chave com o cabeçalho.
        Não há outros escalões publicados.
      </p>
      <div className="rounded-2xl overflow-hidden border border-slate-200 mb-6">
        <table className="w-full text-sm border-collapse">
          <caption className="sr-only">Limites de pedidos por minuto</caption>
          <thead>
            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
              <th className="text-left px-5 py-3 font-semibold text-slate-700">Identidade</th>
              <th className="text-left px-5 py-3 font-semibold text-slate-700">Pedidos / min</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="px-5 py-3 text-slate-700">Sem chave (por endereço IP)</td>
              <td className="px-5 py-3 text-slate-600">30</td>
            </tr>
            <tr>
              <td className="px-5 py-3 text-slate-700">Com X-API-Key</td>
              <td className="px-5 py-3 text-slate-600">300</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-sm text-slate-500 mb-3">
        Cada resposta inclui cabeçalhos de quota (valores observados sem chave):
      </p>
      <CodeBlock code={RATE_LIMIT_HEADERS} language="http" label="Cabeçalhos" />
      <p className="text-sm text-slate-500 mb-3 mt-5">
        Acima do limite o gateway responde 429:
      </p>
      <CodeBlock code={RATE_LIMIT_429} language="json" label="429 Too Many Requests" />
    </section>
  )
}

export function ErrosPage() {
  return (
    <section>
      <SectionHeading>Erros</SectionHeading>
      <div className="rounded-2xl overflow-hidden border border-slate-200">
        <table className="w-full text-sm border-collapse">
          <caption className="sr-only">Códigos de erro HTTP</caption>
          <thead>
            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
              <th className="text-left px-5 py-3 font-semibold text-slate-700">Código</th>
              <th className="text-left px-5 py-3 font-semibold text-slate-700">Quando</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="px-5 py-3 font-mono text-xs">400</td>
              <td className="px-5 py-3 text-slate-600">Parâmetro inválido ou em falta (ex.: pesquisa DRE sem q).</td>
            </tr>
            <tr className="border-b border-slate-100">
              <td className="px-5 py-3 font-mono text-xs">404</td>
              <td className="px-5 py-3 text-slate-600">Recurso inexistente (sismo, paragem, iniciativa, rota).</td>
            </tr>
            <tr className="border-b border-slate-100">
              <td className="px-5 py-3 font-mono text-xs">429</td>
              <td className="px-5 py-3 text-slate-600">Limite de 30/min (endereço IP) ou 300/min (chave) excedido.</td>
            </tr>
            <tr>
              <td className="px-5 py-3 font-mono text-xs">502</td>
              <td className="px-5 py-3 text-slate-600">Serviço a montante indisponível (observado em /v1/anpc/hotspots).</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}
