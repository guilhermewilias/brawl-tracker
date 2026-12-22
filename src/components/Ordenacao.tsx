import type { Ordem } from '../calc'

const OPCOES: [Ordem, string][] = [
  ['perto', 'Perto de 1k'],
  ['menos', 'Menos troféus'],
  ['nome', 'Nome'],
]

export default function Ordenacao({ ordem, aoMudar }: { ordem: Ordem; aoMudar: (o: Ordem) => void }) {
  return (
    <div className="ordenacao" role="group" aria-label="Ordenar por">
      {OPCOES.map(([valor, texto]) => (
        <button key={valor} type="button" className="botao" aria-pressed={ordem === valor} onClick={() => aoMudar(valor)}>
          {texto}
        </button>
      ))}
    </div>
  )
}
