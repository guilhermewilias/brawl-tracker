import { faltamPara1k, type Brawler } from '../calc'
import Retrato from './Retrato'

interface Props {
  brawlers: Brawler[]
  aoAbrir: (nome: string) => void
}

export default function Sugestao({ brawlers, aoAbrir }: Props) {
  if (!brawlers.length) return null
  return (
    <section className="sugestao" aria-labelledby="sugestao-titulo">
      <h2 id="sugestao-titulo">Sugestão do dia</h2>
      <ul>
        {brawlers.map((b) => (
          <li key={b.nome}>
            <button
              type="button"
              aria-label={`${b.nome}, faltam ${faltamPara1k(b.trofeus)}`}
              onClick={() => aoAbrir(b.nome)}
            >
              <Retrato nome={b.nome} />
              <span className="sugestao-nome">{b.nome}</span>
              <span className="sugestao-faltam">−{faltamPara1k(b.trofeus)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
