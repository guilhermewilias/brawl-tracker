import { useCallback, useEffect, useMemo, useState } from 'react'
import { filtrar, listarModos, ordenar, passouDe1k, SEM_FILTROS, sugestoes, type Ordem } from './calc'
import { buscarRetratos, retratoDe, type Retratos } from './retratos'
import { useTracker } from './useTracker'
import BrawlerCard from './components/BrawlerCard'
import Comemoracao from './components/Comemoracao'
import EditarPainel from './components/EditarPainel'
import Filtragem from './components/Filtragem'
import Ordenacao from './components/Ordenacao'
import Painel from './components/Painel'
import Sugestao from './components/Sugestao'

export default function App() {
  const { brawlers, erroAoSalvar, definirTrofeus, alterarNivel } = useTracker()
  const [ordem, setOrdem] = useState<Ordem>('perto')
  const [filtros, setFiltros] = useState(SEM_FILTROS)
  const [festa, setFesta] = useState<string | null>(null)
  const [aberto, setAberto] = useState<string | null>(null)
  const [retratos, setRetratos] = useState<Retratos>({})

  useEffect(() => {
    buscarRetratos().then(setRetratos)
  }, [])

  const lista = useMemo(() => ordenar(filtrar(brawlers, filtros), ordem), [brawlers, filtros, ordem])
  const modos = useMemo(() => listarModos(brawlers), [brawlers])
  const doDia = useMemo(() => sugestoes(brawlers), [brawlers])
  const emEdicao = brawlers.find((b) => b.nome === aberto)
  const fechar = useCallback(() => setAberto(null), [])
  const fecharFesta = useCallback(() => setFesta(null), [])

  const mudarTrofeus = (nome: string, valor: number) => {
    const antes = brawlers.find((b) => b.nome === nome)?.trofeus ?? 0
    definirTrofeus(nome, valor)
    if (passouDe1k(antes, valor)) {
      setAberto(null)
      setFesta(nome)
    }
  }

  return (
    <>
      <header className="topo">
        <h1>Brawl Tracker</h1>
        <a href="#brawlers">Brawlers</a>
      </header>
      <main>
        {erroAoSalvar && (
          <p className="aviso" role="alert">
            O navegador não deixou salvar. Se fechar esta página, as mudanças somem. Saia da aba
            anônima ou libere espaço.
          </p>
        )}
        <Painel brawlers={brawlers} />
        <Sugestao brawlers={doDia} retratos={retratos} aoAbrir={setAberto} />
        <Filtragem filtros={filtros} modos={modos} achados={lista.length} aoMudar={setFiltros} />
        <Ordenacao ordem={ordem} aoMudar={setOrdem} />
        <ul className="lista" id="brawlers">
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
          aoDefinirTrofeus={mudarTrofeus}
          aoAlterarNivel={alterarNivel}
          aoFechar={fechar}
        />
      )}
      {festa && <Comemoracao nome={festa} retrato={retratoDe(retratos, festa)} aoFechar={fecharFesta} />}
    </>
  )
}
