import { useEffect, useRef, useState, type FormEvent } from 'react'
import { DERROTA, faltamPara1k, lerTrofeus, META_BRAWLER, NIVEL_MAX, VITORIA, type Brawler } from '../calc'
import { numero } from '../formato'
import Barra from './Barra'
import Retrato from './Retrato'
import { SeloFase, SeloNivel, SeloPrestigio } from './Selos'

interface Props {
  brawler: Brawler
  retrato?: string
  aoDefinirTrofeus: (nome: string, valor: number) => void
  aoAlterarNivel: (nome: string, delta: number) => void
  aoFechar: () => void
}

export default function EditarPainel({ brawler, retrato, aoDefinirTrofeus, aoAlterarNivel, aoFechar }: Props) {
  const { nome, trofeus, nivel, modo } = brawler
  const dialogo = useRef<HTMLDialogElement>(null)
  // null = campo intocado, mostra o valor salvo.
  const [digitado, setDigitado] = useState<string | null>(null)
  const valor = digitado === null ? trofeus : lerTrofeus(digitado)
  const faltam = faltamPara1k(trofeus)

  useEffect(() => {
    const d = dialogo.current
    d?.showModal()
    return () => d?.close()
  }, [])

  const somar = (delta: number) => {
    if (valor === null) return
    aoDefinirTrofeus(nome, valor + delta)
    setDigitado(null)
  }

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    if (valor === null) return
    aoDefinirTrofeus(nome, valor)
    aoFechar()
  }

  return (
    <dialog
      ref={dialogo}
      className="editar"
      aria-labelledby="editar-nome"
      onCancel={(e) => {
        e.preventDefault()
        aoFechar()
      }}
      onClick={(e) => e.target === e.currentTarget && aoFechar()}
    >
      <form onSubmit={enviar} noValidate>
        <header>
          <span className="card-retrato">
            <Retrato nome={nome} url={retrato} />
            <SeloNivel nivel={nivel} />
          </span>
          <div className="editar-titulo">
            <h2 id="editar-nome" className="contorno">{nome}</h2>
            <span className="selos">
              <SeloPrestigio trofeus={trofeus} />
              <SeloFase brawler={brawler} />
              {modo && <span className="modo">{modo}</span>}
            </span>
          </div>
          <button type="button" className="botao fechar" aria-label="Fechar" onClick={aoFechar}>✕</button>
        </header>

        <div className="editar-trofeus">
          <button type="button" className="botao vermelho grande" disabled={valor === null} onClick={() => somar(DERROTA)}>
            −{-DERROTA}
          </button>
          <input
            aria-label="Troféus"
            aria-invalid={valor === null}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={5}
            value={digitado ?? String(trofeus)}
            onFocus={(e) => e.target.select()}
            onChange={(e) => setDigitado(e.target.value)}
          />
          <button type="button" className="botao verde grande" disabled={valor === null} onClick={() => somar(VITORIA)}>
            +{VITORIA}
          </button>
        </div>

        <Barra valor={trofeus} meta={META_BRAWLER} rotulo="Troféus até 1.000" />
        <p className="legenda" role="status">
          {valor === null
            ? 'Digite um número inteiro.'
            : faltam > 0
              ? <>Faltam <b>{numero(faltam)}</b> para 1.000</>
              : <b>Já passou de 1.000!</b>}
        </p>

        <div className="editar-nivel">
          <button type="button" className="botao" disabled={nivel <= 1} onClick={() => aoAlterarNivel(nome, -1)}>
            −1 nível
          </button>
          <button type="button" className="botao roxo" disabled={nivel >= NIVEL_MAX} onClick={() => aoAlterarNivel(nome, 1)}>
            {nivel >= NIVEL_MAX ? 'Nível máximo' : 'Upei de nível!'}
          </button>
        </div>
        <button type="submit" className="botao grande" disabled={valor === null}>Pronto</button>
      </form>
    </dialog>
  )
}
