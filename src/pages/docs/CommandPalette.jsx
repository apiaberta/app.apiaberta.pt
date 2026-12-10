import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, Hash, Search, Terminal } from 'lucide-react'
import { searchDocs } from '../../docs/pages'

const TYPE_META = {
  page: { label: 'Página', Icon: FileText },
  heading: { label: 'Secção', Icon: Hash },
  endpoint: { label: 'Endpoint', Icon: Terminal },
}

export default function CommandPalette({ onClose }) {
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const results = useMemo(() => searchDocs(query), [query])

  useEffect(() => {
    const id = window.requestAnimationFrame(() => inputRef.current?.focus())
    return () => window.cancelAnimationFrame(id)
  }, [])

  function go(to) {
    onClose()
    navigate(to)
  }

  function onQueryChange(value) {
    setQuery(value)
    setActive(0)
  }

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (event.key === 'ArrowDown') {
        event.preventDefault()
        setActive((current) => (results.length ? (current + 1) % results.length : 0))
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        setActive((current) => (results.length ? (current - 1 + results.length) % results.length : 0))
      } else if (event.key === 'Enter') {
        event.preventDefault()
        const item = results[active]
        if (item) {
          onClose()
          navigate(item.to)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [results, active, onClose, navigate])

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Fechar pesquisa"
        className="absolute inset-0 border-0 cursor-pointer"
        style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)' }}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pesquisar na documentação"
        data-command-palette="docs"
        className="relative w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl"
        style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}
      >
        <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-200">
          <Search size={16} className="text-slate-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Pesquisar na documentação"
            aria-label="Pesquisar na documentação"
            className="flex-1 border-0 outline-none text-sm bg-transparent text-slate-800 placeholder:text-slate-400"
          />
          <kbd
            className="text-[10px] font-semibold px-1.5 py-0.5 rounded border border-slate-200 text-slate-400"
          >
            Esc
          </kbd>
        </div>
        <ul className="list-none m-0 p-2 max-h-[min(24rem,55vh)] overflow-y-auto" role="listbox">
          {results.length === 0 ? (
            <li className="px-3 py-6 text-sm text-center text-slate-500">Nenhum resultado</li>
          ) : results.map((item, index) => {
            const meta = TYPE_META[item.type] || TYPE_META.page
            const selected = index === active
            return (
              <li key={item.id} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(index)}
                  onClick={() => go(item.to)}
                  className="w-full flex items-start gap-3 text-left px-3 py-2.5 rounded-xl border-0 cursor-pointer"
                  style={{
                    backgroundColor: selected ? '#F0FDF4' : 'transparent',
                  }}
                >
                  <meta.Icon
                    size={15}
                    className="mt-0.5 shrink-0"
                    style={{ color: selected ? '#16A34A' : '#94A3B8' }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-slate-800 truncate">{item.title}</span>
                    <span className="block text-xs text-slate-500 truncate">{item.subtitle}</span>
                  </span>
                  <span className="text-[10px] uppercase tracking-wide text-slate-400 mt-0.5 shrink-0">
                    {meta.label}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <div
          className="flex items-center gap-3 px-4 py-2 text-[11px] text-slate-400 border-t border-slate-100"
          style={{ backgroundColor: '#F8FAFC' }}
        >
          <span>↑↓ navegar</span>
          <span>Enter abrir</span>
          <span>Esc fechar</span>
        </div>
      </div>
    </div>
  )
}
