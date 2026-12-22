import { useCallback, useEffect, useMemo, useState } from 'react'
import { ordenar, type Ordem } from './calc'
import { buscarRetratos, retratoDe, type Retratos } from './retratos'
import { useTracker } from './useTracker'
import BrawlerCard from './components/BrawlerCard'
import EditarPainel from './components/EditarPainel'
import Ordenacao from './components/Ordenacao'
import Painel from './components/Painel'

export default function App() {
  const { brawlers, erroAoSalvar, definirTrofeus, alterarNivel } = useTracker()
  const [ordem, setOrdem] = useState<Ordem>('perto')
  const [aberto, setAberto] = useState<string | null>(null)
  const [retratos, setRetratos] = useState<Retratos>({})

  useEffect(() => {
    buscarRetratos().then(setRetratos)
  }, [])

  const lista = useMemo(() => ordenar(brawlers, ordem), [brawlers, ordem])
  const emEdicao = brawlers.find((b) => b.nome === aberto)
  const fechar = useCallback(() => setAberto(null), [])

  return (
    <>
      <main>
        <h1 className="contorno">Brawl Tracker</h1>
        {erroAoSalvar && (
          <p className="aviso" role="alert">
            O navegador não deixou salvar. Se fechar esta página, as mudanças somem. Saia da aba
            anônima ou libere espaço.
          </p>
        )}
        <Painel brawlers={brawlers} />
        <Ordenacao ordem={ordem} aoMudar={setOrdem} />
        <ul className="lista">
          {lista.map((b) => (
            <li key={b.nome}>
              <BrawlerCard brawler={b} retrato={retratoDe(retratos, b.nome)} aoAbrir={setAberto} />
            </li>
          ))}
        </ul>
      </main>
      <footer>
        Projeto de fã, sem fins comerciais. Este material não é oficial e não é endossado pela
        Supercell. Veja a{' '}
        <a href="https://www.supercell.com/fan-content-policy">Política de Conteúdo de Fãs</a>.
        Retratos: <a href="https://brawlify.com">Brawlify</a>.
      </footer>
      {emEdicao && (
        <EditarPainel
          key={emEdicao.nome}
          brawler={emEdicao}
          retrato={retratoDe(retratos, emEdicao.nome)}
          aoDefinirTrofeus={definirTrofeus}
          aoAlterarNivel={alterarNivel}
          aoFechar={fechar}
        />
      )}
    </>
  )
}
