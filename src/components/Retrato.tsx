import { useState, type CSSProperties } from 'react'
import { corpoDe, retratoDe } from '../retratos'

const iniciais = (nome: string) => {
  const partes = nome.split(/[\s-]+/).filter((p) => p !== 'e')
  return (partes.length > 1 ? partes[0][0] + partes[1][0] : nome.slice(0, 2)).toUpperCase()
}

/** Cor fixa por nome, para as iniciais não ficarem todas iguais. */
const matiz = (nome: string) => [...nome].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)

interface Props {
  nome: string
  /** Prefere a imagem de corpo inteiro. */
  corpo?: boolean
}

export default function Retrato({ nome, corpo }: Props) {
  const [falhas, setFalhas] = useState<string[]>([])
  const imagem = [corpo && corpoDe(nome), retratoDe(nome)].find((u): u is string => !!u && !falhas.includes(u))
  return (
    <span className="retrato" style={{ '--matiz': matiz(nome) } as CSSProperties} aria-hidden="true">
      {imagem ? (
        <img
          key={imagem}
          src={imagem}
          alt=""
          loading="lazy"
          onError={() => setFalhas((f) => [...f, imagem])}
        />
      ) : (
        <span>{iniciais(nome)}</span>
      )}
    </span>
  )
}
