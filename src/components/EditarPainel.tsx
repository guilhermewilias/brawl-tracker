import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  DERROTA, fase, faltamPara1k, lerTrofeus, NIVEL_MAX, prestigio, VITORIA, type Brawler,
} from '../calc'
import { numero } from '../formato'
import { corpoInteiro } from '../retratos'
import Retrato from './Retrato'

interface Props {
  brawler: Brawler
  retrato?: string
  aoDefinirTrofeus: (nome: string, valor: number) => void
  aoAlterarNivel: (nome: string, delta: number) => void
  aoFechar: () => void
}

/** Etiqueta do HUD, ligada ao brawler por uma linha. */
function Etiqueta({ lugar, titulo, valor, nota }: { lugar: string; titulo: string; valor: ReactNode; nota: string }) {
  return (
    <div className={`etiqueta corte ${lugar}`}>
      <dt>[{titulo}]</dt>
      <dd>
        <strong>{valor}</strong>
        <span>{nota}</span>
      </dd>
      <svg className="fio" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 6H45L100 58" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  )
}

export default function EditarPainel({ brawler, retrato, aoDefinirTrofeus, aoAlterarNivel, aoFechar }: Props) {
  const { nome, trofeus, nivel, modo } = brawler
  const dialogo = useRef<HTMLDialogElement>(null)
  // null = campo intocado, mostra o valor salvo.
  const [digitado, setDigitado] = useState<string | null>(null)
  const valor = digitado === null ? trofeus : lerTrofeus(digitado)
  const faltam = faltamPara1k(trofeus)
  const f = fase(brawler)
  const [, modoNome = modo, modoNota] = modo?.match(/^(.*?)\s*\((.*)\)$/) ?? []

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
    >
      <form onSubmit={enviar} noValidate>
        <header>
          <span>BRAWL <em>TRACKER</em></span>
          <button type="button" className="fechar" onClick={aoFechar}>Fechar ✕</button>
        </header>

        <div className="figura">
          <Retrato nome={nome} url={retrato} preferida={corpoInteiro(retrato)} />
        </div>

        <dl className="etiquetas">
          <Etiqueta
            lugar="c1"
            titulo="Troféus"
            valor={numero(trofeus)}
            nota={prestigio(trofeus) > 0 ? `Prestígio ${prestigio(trofeus)}` : 'de 1.000'}
          />
          <Etiqueta
            lugar="c2"
            titulo="Faltam"
            valor={numero(faltam)}
            nota={faltam > 0 ? 'para 1.000' : 'já passou de 1.000'}
          />
          <Etiqueta
            lugar="c3"
            titulo="Melhor modo"
            valor={modoNome ?? 'Sem modo'}
            nota={modoNota ?? (modo ? 'recomendado' : 'não definido no plano')}
          />
          <Etiqueta
            lugar="c4"
            titulo="Nível"
            valor={nivel}
            nota={nivel >= NIVEL_MAX ? 'máximo' : `de ${NIVEL_MAX}`}
          />
        </dl>

        <div className="ficha">
          <p>Brawler:</p>
          <h2 id="editar-nome">{nome}</h2>
          <p className="ficha-status">Status: {f === 'concluido' ? 'concluído' : `fase ${f}`}</p>
        </div>

        <div className="controles">
          <div className="editar-trofeus">
            <button type="button" className="tatico corte" aria-label={`Derrota: ${DERROTA} troféus`} disabled={valor === null} onClick={() => somar(DERROTA)}>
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
            <button type="button" className="tatico cheio" aria-label={`Vitória: +${VITORIA} troféus`} disabled={valor === null} onClick={() => somar(VITORIA)}>
              +{VITORIA}
            </button>
          </div>
          <p className="erro" role="status">{valor === null && 'Digite um número inteiro.'}</p>
          <div className="editar-nivel">
            <button type="button" className="tatico corte" disabled={nivel <= 1} onClick={() => aoAlterarNivel(nome, -1)}>
              −1 nível
            </button>
            <button type="button" className="tatico corte" disabled={nivel >= NIVEL_MAX} onClick={() => aoAlterarNivel(nome, 1)}>
              {nivel >= NIVEL_MAX ? 'Nível máximo' : 'Upei de nível'}
            </button>
          </div>
          <button type="submit" className="tatico cheio" disabled={valor === null}>Pronto</button>
        </div>
      </form>
    </dialog>
  )
}
