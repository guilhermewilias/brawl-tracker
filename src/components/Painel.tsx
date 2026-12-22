import { META_BRAWLER, META_TOTAL, resumo, type Brawler } from '../calc'
import { numero } from '../formato'
import Barra from './Barra'
import TrofeuIcone from './TrofeuIcone'

export default function Painel({ brawlers }: { brawlers: Brawler[] }) {
  const r = resumo(brawlers)
  return (
    <section className="painel caixa" aria-label="Resumo">
      <p className="total contorno">
        <TrofeuIcone />
        {numero(r.total)}
      </p>
      <Barra valor={r.total} meta={META_TOTAL} rotulo={`Troféus até ${numero(META_TOTAL)}`} />
      <p className="legenda">
        {r.faltamMeta > 0
          ? <>Faltam <b>{numero(r.faltamMeta)}</b> para {numero(META_TOTAL)}</>
          : <b>Meta de {numero(META_TOTAL)} batida!</b>}
      </p>
      <dl>
        <div>
          <dt>Com {numero(META_BRAWLER)}+</dt>
          <dd className="contorno">{r.com1k}/{r.quantidade}</dd>
        </div>
        <div>
          <dt>Faltam p/ 1k em todos</dt>
          <dd className="contorno">{numero(r.faltamTodos1k)}</dd>
        </div>
      </dl>
    </section>
  )
}
