import { useEffect, useRef, useState, type FormEvent } from 'react'
import { lerTrofeus, NIVEL_MAX, nomeRepetido, type Brawler } from '../calc'

interface Props {
  brawlers: Brawler[]
  modos: string[]
  aoAdicionar: (b: Brawler) => void
  aoFechar: () => void
}

export default function NovoBrawler({ brawlers, modos, aoAdicionar, aoFechar }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const [nome, setNome] = useState('')
  const [trofeus, setTrofeus] = useState('0')
  const [nivel, setNivel] = useState(1)
  const [modo, setModo] = useState('')
  const [erro, setErro] = useState('')

  useEffect(() => {
    const d = dialogo.current
    d?.showModal()
    return () => d?.close()
  }, [])

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    const valor = lerTrofeus(trofeus)
    if (!/[a-z0-9]/i.test(nome)) return setErro('Digite o nome do brawler.')
    if (nomeRepetido(brawlers, nome)) return setErro('Esse brawler já está na lista.')
    if (valor === null) return setErro('Os troféus precisam ser um número inteiro.')
    aoAdicionar({ nome: nome.trim(), trofeus: valor, nivel, modo: modo || null })
    aoFechar()
  }

  return (
    <dialog
      ref={dialogo}
      className="novo"
      aria-labelledby="novo-titulo"
      onCancel={(e) => {
        e.preventDefault()
        aoFechar()
      }}
    >
      <form onSubmit={enviar} noValidate>
        <h2 id="novo-titulo">Novo brawler</h2>
        <label>
          Nome
          <input value={nome} maxLength={24} autoComplete="off" onChange={(e) => setNome(e.target.value)} />
        </label>
        <div className="novo-dupla">
          <label>
            Troféus
            <input
              inputMode="numeric"
              autoComplete="off"
              maxLength={5}
              value={trofeus}
              onFocus={(e) => e.target.select()}
              onChange={(e) => setTrofeus(e.target.value)}
            />
          </label>
          <label>
            Nível
            <select value={nivel} onChange={(e) => setNivel(Number(e.target.value))}>
              {Array.from({ length: NIVEL_MAX }, (_, i) => <option key={i}>{i + 1}</option>)}
            </select>
          </label>
        </div>
        <label>
          Melhor modo
          <select value={modo} onChange={(e) => setModo(e.target.value)}>
            <option value="">Sem modo</option>
            {modos.map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        <p className="novo-erro" role="alert">{erro}</p>
        <div className="novo-dupla">
          <button type="button" className="botao" onClick={aoFechar}>Cancelar</button>
          <button type="submit" className="botao principal">Adicionar</button>
        </div>
      </form>
    </dialog>
  )
}
