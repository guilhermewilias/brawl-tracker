import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { marcas, type Ponto } from '../calc'
import { diaCurto, numero, sinal } from '../formato'

export default function Grafico({ pontos }: { pontos: Ponto[] }) {
  const [ativo, setAtivo] = useState<number | null>(null)
  const totais = pontos.map((p) => p.total)
  const eixo = marcas(Math.min(...totais), Math.max(...totais))
  const [min, max] = [eixo[0], eixo.at(-1)!]
  const fim = pontos.length - 1
  const x = (i: number) => (i / fim) * 100
  const y = (v: number) => 100 - ((v - min) / (max - min)) * 100
  const linha = pontos.map((p, i) => `${i ? 'L' : 'M'}${x(i)} ${y(p.total)}`).join('')

  const mover = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setAtivo(Math.min(fim, Math.max(0, Math.round(((e.clientX - r.left) / r.width) * fim))))
  }
  const teclar = (e: KeyboardEvent) => {
    const passo = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!passo) return
    e.preventDefault()
    setAtivo((a) => Math.min(fim, Math.max(0, (a ?? fim) + passo)))
  }

  const marcado = pontos[ativo ?? fim]
  const variacao = ativo ? marcado.total - pontos[ativo - 1].total : null

  return (
    <figure className="grafico">
      <figcaption>Troféus no fim de cada dia</figcaption>
      <div className="grafico-corpo">
        <div className="grafico-eixo" aria-hidden="true">
          {eixo.map((v) => <span key={v} style={{ top: `${y(v)}%` }}>{numero(v)}</span>)}
        </div>
        <div
          className="grafico-area"
          role="slider"
          tabIndex={0}
          aria-label="Troféus por dia"
          aria-valuemin={0}
          aria-valuemax={fim}
          aria-valuenow={ativo ?? fim}
          aria-valuetext={`${diaCurto(marcado.dia)}: ${numero(marcado.total)} troféus`}
          onPointerDown={mover}
          onPointerMove={mover}
          onPointerLeave={() => setAtivo(null)}
          onKeyDown={teclar}
          onBlur={() => setAtivo(null)}
        >
          {eixo.map((v) => <i key={v} className="grade" style={{ top: `${y(v)}%` }} />)}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path className="preenchimento" d={`${linha}L100 100L0 100Z`} />
            <path className="linha-grafico" d={linha} vectorEffect="non-scaling-stroke" />
          </svg>
          {ativo !== null && <i className="mira" style={{ left: `${x(ativo)}%` }} />}
          <i className="ponto" style={{ left: `${x(ativo ?? fim)}%`, top: `${y(marcado.total)}%` }} />
          {ativo !== null && (
            <div className="dica" style={{ left: `clamp(62px, ${x(ativo)}%, calc(100% - 62px))` }}>
              <b>{numero(marcado.total)}</b>
              <span>{diaCurto(marcado.dia)}{variacao !== null && ` · ${sinal(variacao)}`}</span>
            </div>
          )}
        </div>
      </div>
      <div className="grafico-dias" aria-hidden="true">
        <span>{diaCurto(pontos[0].dia)}</span>
        <span>hoje</span>
      </div>
    </figure>
  )
}
