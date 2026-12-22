import { memo } from 'react'
import { faltamPara1k, META_BRAWLER, type Brawler } from '../calc'
import { numero } from '../formato'
import Barra from './Barra'
import Retrato from './Retrato'
import { SeloFase, SeloNivel, SeloPrestigio } from './Selos'
import TrofeuIcone from './TrofeuIcone'

interface Props {
  brawler: Brawler
  retrato?: string
  aoAbrir: (nome: string) => void
}

function BrawlerCard({ brawler, retrato, aoAbrir }: Props) {
  const { nome, trofeus, nivel, modo } = brawler
  const faltam = faltamPara1k(trofeus)
  return (
    <button type="button" className="card caixa" onClick={() => aoAbrir(nome)}>
      <span className="card-retrato">
        <Retrato nome={nome} url={retrato} />
        <SeloNivel nivel={nivel} />
      </span>
      <span className="card-info">
        <span className="linha">
          <span className="nome contorno">{nome}</span>
          <span className="trofeus contorno">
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
  )
}

export default memo(BrawlerCard)
