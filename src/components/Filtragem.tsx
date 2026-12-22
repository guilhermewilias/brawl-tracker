import { SEM_FILTROS, type Fase, type Filtros } from '../calc'

const FASES: [Fase, string][] = [
  [1, 'Fase 1'],
  [2, 'Fase 2'],
  [3, 'Fase 3'],
  [4, 'Fase 4'],
  ['concluido', 'Concluído'],
]

interface Props {
  filtros: Filtros
  modos: string[]
  achados: number
  aoMudar: (f: Filtros) => void
}

export default function Filtragem({ filtros, modos, achados, aoMudar }: Props) {
  const ativo = filtros.busca.trim() !== '' || filtros.fase !== null || filtros.modo !== null
  return (
    <search className="filtragem">
      <input
        type="search"
        placeholder="Buscar brawler"
        aria-label="Buscar brawler"
        autoComplete="off"
        value={filtros.busca}
        onChange={(e) => aoMudar({ ...filtros, busca: e.target.value })}
      />
      <select
        aria-label="Filtrar por modo"
        value={filtros.modo ?? ''}
        onChange={(e) => aoMudar({ ...filtros, modo: e.target.value || null })}
      >
        <option value="">Todos os modos</option>
        {modos.map((m) => <option key={m}>{m}</option>)}
      </select>
      <select
        aria-label="Filtrar por fase"
        value={filtros.fase ?? ''}
        onChange={(e) =>
          aoMudar({ ...filtros, fase: FASES.find(([f]) => String(f) === e.target.value)?.[0] ?? null })
        }
      >
        <option value="">Todas as fases</option>
        {FASES.map(([f, texto]) => <option key={f} value={f}>{texto}</option>)}
      </select>
      {ativo && (
        <div className="achados">
          <span role="status">
            {achados === 0 ? 'Nenhum brawler encontrado' : `${achados} brawler${achados > 1 ? 's' : ''}`}
          </span>
          <button type="button" className="botao" onClick={() => aoMudar(SEM_FILTROS)}>Limpar</button>
        </div>
      )}
    </search>
  )
}
