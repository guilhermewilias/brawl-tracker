import { useRef, useState, type ChangeEvent } from 'react'
import type { Estado } from '../calc'
import { numero } from '../formato'
import { INICIAL, interpretar } from '../storage'

interface Props {
  estado: Estado
  aoTrocar: (e: Estado) => void
}

const total = (e: Estado) => numero(e.brawlers.reduce((s, b) => s + b.trofeus, 0))

export default function Backup({ estado, aoTrocar }: Props) {
  const arquivo = useRef<HTMLInputElement>(null)
  const [aviso, setAviso] = useState('')

  const exportar = () => {
    const agora = new Date()
    const dia = [agora.getFullYear(), agora.getMonth() + 1, agora.getDate()]
      .map((n) => String(n).padStart(2, '0'))
      .join('-')
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(estado, null, 1)], { type: 'application/json' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = `brawl-tracker-${dia}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
    setAviso('Backup baixado. Para usar em outro aparelho, abra o site nele e toque em Importar.')
  }

  const importar = async (e: ChangeEvent<HTMLInputElement>) => {
    const campo = e.target
    const escolhido = campo.files?.[0]
    if (!escolhido) return
    const novo = interpretar(await escolhido.text())
    campo.value = '' // permite escolher o mesmo arquivo de novo
    if (!novo) return setAviso('Esse arquivo não é um backup do Brawl Tracker. Nada foi alterado.')
    if (!confirm(`Trocar os dados daqui (${total(estado)} troféus) pelos do arquivo (${total(novo)} troféus)?`)) return
    aoTrocar(novo)
    setAviso(`Backup importado: ${total(novo)} troféus.`)
  }

  const restaurar = () => {
    if (!confirm('Voltar aos dados iniciais? Tudo que você editou e o histórico serão apagados. Exporte um backup antes se quiser guardar.')) return
    aoTrocar(INICIAL)
    setAviso('Dados iniciais restaurados.')
  }

  return (
    <section className="backup" aria-labelledby="backup-titulo">
      <h2 id="backup-titulo">Backup</h2>
      <p>Seus dados ficam só neste navegador. Exporte de vez em quando para não perder nada.</p>
      <div className="backup-botoes">
        <button type="button" className="botao principal" onClick={exportar}>Exportar</button>
        <button type="button" className="botao" onClick={() => arquivo.current?.click()}>Importar</button>
        <button type="button" className="botao" onClick={restaurar}>Restaurar início</button>
      </div>
      <input ref={arquivo} type="file" accept=".json,application/json" hidden aria-label="Arquivo de backup" onChange={importar} />
      <p role="status">{aviso}</p>
    </section>
  )
}
