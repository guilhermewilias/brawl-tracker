import { useState, type CSSProperties } from 'react'

const iniciais = (nome: string) => {
  const partes = nome.split(/[\s-]+/).filter((p) => p !== 'e')
  return (partes.length > 1 ? partes[0][0] + partes[1][0] : nome.slice(0, 2)).toUpperCase()
}

/** Cor fixa por nome, para as iniciais não ficarem todas iguais. */
const matiz = (nome: string) => [...nome].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)

interface Props {
  nome: string
  url?: string
  /** Imagem preferida; se falhar, usa a url e, por último, as iniciais. */
  preferida?: string
}

export default function Retrato({ nome, url, preferida }: Props) {
  const [falhas, setFalhas] = useState<string[]>([])
  const imagem = [preferida, url].find((u) => u && !falhas.includes(u))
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
