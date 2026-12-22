import { fase, NIVEL_MAX, prestigio, type Brawler } from '../calc'

export function SeloNivel({ nivel }: { nivel: number }) {
  return (
    <span className={`selo-nivel contorno ${nivel >= NIVEL_MAX ? 'maximo' : ''}`} aria-label={`Nível ${nivel}`}>
      {nivel}
    </span>
  )
}

export function SeloFase({ brawler }: { brawler: Brawler }) {
  const f = fase(brawler)
  return <span className={`selo fase-${f}`}>{f === 'concluido' ? 'Concluído' : `Fase ${f}`}</span>
}

export function SeloPrestigio({ trofeus }: { trofeus: number }) {
  const p = prestigio(trofeus)
  return p > 0 ? (
    <span className="selo prestigio" aria-label={`Prestígio ${p}`}>
      P{p}
    </span>
  ) : null
}
