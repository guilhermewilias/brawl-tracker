import { useState, type CSSProperties } from 'react'

const iniciais = (nome: string) => {
  const partes = nome.split(/[\s-]+/).filter((p) => p !== 'e')
  return (partes.length > 1 ? partes[0][0] + partes[1][0] : nome.slice(0, 2)).toUpperCase()
}

/** Cor fixa por nome, para as iniciais não ficarem todas iguais. */
const matiz = (nome: string) => [...nome].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)

export default function Retrato({ nome, url }: { nome: string; url?: string }) {
  const [falhou, setFalhou] = useState<string>()
  return (
    <span className="retrato" style={{ '--matiz': matiz(nome) } as CSSProperties} aria-hidden="true">
      {url && falhou !== url ? (
        <img src={url} alt="" loading="lazy" onError={() => setFalhou(url)} />
      ) : (
        <span>{iniciais(nome)}</span>
      )}
    </span>
  )
}
