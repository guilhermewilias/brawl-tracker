import { useEffect } from 'react'
import type { Registro } from '../calc'
import { numero } from '../formato'

interface Props {
  registro: Registro
  aoDesfazer: () => void
  aoSumir: () => void
}

export default function Desfazer({ registro, aoDesfazer, aoSumir }: Props) {
  useEffect(() => {
    const tempo = setTimeout(aoSumir, 6000)
    return () => clearTimeout(tempo)
  }, [registro, aoSumir])

  return (
    <div className="desfazer" role="status">
      <span>
        {registro.brawler}: {numero(registro.antes)} → <b>{numero(registro.depois)}</b>
      </span>
      <button type="button" className="botao" onClick={aoDesfazer}>Desfazer</button>
    </div>
  )
}
