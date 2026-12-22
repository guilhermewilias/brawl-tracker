import { META_BRAWLER, META_TOTAL, resumo, type Brawler } from '../calc'
import { numero } from '../formato'
import Barra from './Barra'

export default function Painel({ brawlers }: { brawlers: Brawler[] }) {
  const r = resumo(brawlers)
  return (
    <section className="painel" aria-label="Resumo">
      <p className="painel-legenda">
        troféus no total,<br />
        {r.faltamMeta > 0
          ? <>faltam {numero(r.faltamMeta)} para {numero(META_TOTAL)}</>
          : <>meta de {numero(META_TOTAL)} batida</>}
      </p>
      <p className="total">{numero(r.total)}</p>
      <Barra valor={r.total} meta={META_TOTAL} rotulo={`Troféus até ${numero(META_TOTAL)}`} />
      <dl>
        <div>
          <dt>com {numero(META_BRAWLER)} ou mais</dt>
          <dd>{r.com1k}/{r.quantidade}</dd>
        </div>
        <div>
          <dt>faltam para 1k em todos</dt>
          <dd>{numero(r.faltamTodos1k)}</dd>
        </div>
      </dl>
    </section>
  )
}
