import { porcentagem } from '../calc'

interface Props {
  valor: number
  meta: number
  rotulo: string
}

export default function Barra({ valor, meta, rotulo }: Props) {
  const pct = porcentagem(valor, meta)
  return (
    <span
      className={`barra ${pct === 100 ? 'cheia' : ''}`}
      role="progressbar"
      aria-label={rotulo}
      aria-valuemin={0}
      aria-valuemax={meta}
      aria-valuenow={Math.min(valor, meta)}
    >
      <span style={{ width: `${pct}%` }} />
    </span>
  )
}
