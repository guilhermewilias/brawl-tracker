import { useEffect, type CSSProperties } from 'react'
import Retrato from './Retrato'
import TrofeuIcone from './TrofeuIcone'

const CORES = ['#ffd21f', '#3ccf4e', '#ff5fc4', '#8ee6ff', '#ffffff']

/** Confetes espalhados de forma fixa: posição, atraso e giro saem do índice. */
const CONFETES = Array.from({ length: 36 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  background: CORES[i % CORES.length],
  animationDelay: `${((i * i * 5) % 13) * 0.06}s`,
  '--giro': `${(i % 2 ? 1 : -1) * (360 + i * 20)}deg`,
})) as CSSProperties[]

interface Props {
  nome: string
  retrato?: string
  aoFechar: () => void
}

export default function Comemoracao({ nome, retrato, aoFechar }: Props) {
  useEffect(() => {
    const tempo = setTimeout(aoFechar, 2800)
    return () => clearTimeout(tempo)
  }, [aoFechar])

  return (
    <div className="comemoracao" role="status" onClick={aoFechar}>
      {CONFETES.map((estilo, i) => <i key={i} style={estilo} />)}
      <div className="comemoracao-centro">
        <Retrato nome={nome} url={retrato} />
        <strong className="contorno">{nome}</strong>
        <span className="contorno">
          <TrofeuIcone />
          Chegou a 1.000!
        </span>
      </div>
    </div>
  )
}
