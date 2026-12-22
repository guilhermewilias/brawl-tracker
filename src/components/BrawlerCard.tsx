import { memo } from 'react'
import { DERROTA, faltamPara1k, META_BRAWLER, VITORIA, type Brawler } from '../calc'
import { numero } from '../formato'
import Barra from './Barra'
import Retrato from './Retrato'
import { SeloFase, SeloNivel, SeloPrestigio } from './Selos'
import TrofeuIcone from './TrofeuIcone'

interface Props {
  brawler: Brawler
  aoAbrir: (nome: string) => void
  aoSomar: (nome: string, delta: number) => void
}

function BrawlerCard({ brawler, aoAbrir, aoSomar }: Props) {
  const { nome, trofeus, nivel, modo } = brawler
  const faltam = faltamPara1k(trofeus)
  return (
    <article className="card">
      <button type="button" className="card-abrir" onClick={() => aoAbrir(nome)}>
        <span className="card-retrato">
          <Retrato nome={nome} />
          <SeloNivel nivel={nivel} />
        </span>
        <span className="card-info">
          <span className="linha">
            <span className="nome">{nome}</span>
            <span className="trofeus">
              <TrofeuIcone />
              {numero(trofeus)}
            </span>
          </span>
          <Barra valor={trofeus} meta={META_BRAWLER} rotulo={`${nome}: troféus até 1.000`} />
          <span className="linha detalhes">
            <span className="selos">
              <SeloPrestigio trofeus={trofeus} />
              <SeloFase brawler={brawler} />
              {modo && <span className="modo">{modo}</span>}
            </span>
            {faltam > 0 && <span className="faltam">faltam {numero(faltam)}</span>}
          </span>
        </span>
      </button>
      <div className="card-rapido">
        <button type="button" className="botao" aria-label={`${nome}: derrota, ${DERROTA} troféus`} disabled={trofeus === 0} onClick={() => aoSomar(nome, DERROTA)}>
          −{-DERROTA}
        </button>
        <button type="button" className="botao ganhar" aria-label={`${nome}: vitória, +${VITORIA} troféus`} onClick={() => aoSomar(nome, VITORIA)}>
          +{VITORIA}
        </button>
      </div>
    </article>
  )
}

export default memo(BrawlerCard)
