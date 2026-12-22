import { useCallback, useMemo, useRef, useState } from 'react'
import { filtrar, listarModos, ordenar, passouDe1k, SEM_FILTROS, sugestoes, type Ordem } from './calc'
import iniciais from './data/brawlers.json'
import { useTracker } from './useTracker'
import Backup from './components/Backup'
import BrawlerCard from './components/BrawlerCard'
import Comemoracao from './components/Comemoracao'
import Desfazer from './components/Desfazer'
import EditarPainel from './components/EditarPainel'
import Filtragem from './components/Filtragem'
import Historico from './components/Historico'
import NovoBrawler from './components/NovoBrawler'
import Ordenacao from './components/Ordenacao'
import Painel from './components/Painel'
import Sugestao from './components/Sugestao'

const MODOS = listarModos(iniciais)
const DO_JOGO = new Set(iniciais.map((b) => b.nome))

export default function App() {
  const {
    brawlers, historico, erroAoSalvar,
    definirTrofeus, alterarNivel, definirModo, adicionar, remover, substituir, desfazer,
  } = useTracker()
  const [ordem, setOrdem] = useState<Ordem>('perto')
  const [filtros, setFiltros] = useState(SEM_FILTROS)
  const [versao, setVersao] = useState(0)
  const [criando, setCriando] = useState(false)
  const [podeDesfazer, setPodeDesfazer] = useState(false)
  const [festa, setFesta] = useState<string | null>(null)
  const [aberto, setAberto] = useState<string | null>(null)

  // A ordem só é refeita ao filtrar, ordenar, abrir ou fechar um brawler. Se mudasse a cada
  // toque em +8, o card pularia de lugar e o próximo toque cairia em outro brawler.
  const atuais = useRef(brawlers)
  atuais.current = brawlers
  const nomes = useMemo(
    () => ordenar(filtrar(atuais.current, filtros), ordem).map((b) => b.nome),
    [filtros, ordem, aberto, versao, brawlers.length],
  )
  const lista = useMemo(() => {
    const porNome = new Map(brawlers.map((b) => [b.nome, b]))
    return nomes.flatMap((n) => porNome.get(n) ?? [])
  }, [nomes, brawlers])
  const total = brawlers.reduce((s, b) => s + b.trofeus, 0)
  const doDia = useMemo(() => sugestoes(brawlers), [brawlers])
  const emEdicao = brawlers.find((b) => b.nome === aberto)
  const fechar = useCallback(() => setAberto(null), [])
  const fecharFesta = useCallback(() => setFesta(null), [])

  const esconderDesfazer = useCallback(() => setPodeDesfazer(false), [])
  const ultimo = historico.at(-1)

  const mudarTrofeus = useCallback(
    (nome: string, valor: number) => {
      const antes = atuais.current.find((b) => b.nome === nome)?.trofeus ?? 0
      if (antes === Math.max(0, valor)) return
      definirTrofeus(nome, valor)
      setPodeDesfazer(true)
      if (passouDe1k(antes, valor)) {
        setAberto(null)
        setFesta(nome)
      }
    },
    [definirTrofeus],
  )

  const somar = useCallback(
    (nome: string, delta: number) => {
      const atual = atuais.current.find((b) => b.nome === nome)
      if (atual) mudarTrofeus(nome, atual.trofeus + delta)
    },
    [mudarTrofeus],
  )

  return (
    <>
      <header className="topo">
        <h1>Brawl Tracker</h1>
        <nav>
          <a className="botao" href="#historico">Histórico</a>
          <button type="button" className="botao" aria-label="Novo brawler" onClick={() => setCriando(true)}>
            + Novo
          </button>
        </nav>
      </header>
      <main>
        {erroAoSalvar && (
          <p className="aviso" role="alert">
            O navegador não deixou salvar. Se fechar esta página, as mudanças somem. Saia da aba
            anônima ou libere espaço.
          </p>
        )}
        <Painel brawlers={brawlers} />
        <Sugestao brawlers={doDia} aoAbrir={setAberto} />
        <Filtragem filtros={filtros} modos={MODOS} achados={lista.length} aoMudar={setFiltros} />
        {/* A barra de ordenar gruda no topo só enquanto a lista está na tela. */}
        <div>
          <Ordenacao ordem={ordem} aoMudar={setOrdem} />
          <ul className="lista">
            {lista.map((b) => (
              <li key={b.nome}>
                <BrawlerCard brawler={b} aoAbrir={setAberto} aoSomar={somar} />
              </li>
            ))}
          </ul>
        </div>
        <Historico historico={historico} total={total} />
        <Backup
          estado={{ brawlers, historico }}
          aoTrocar={(novo) => {
            substituir(novo)
            esconderDesfazer()
            setVersao((v) => v + 1) // refaz a ordem da lista
          }}
        />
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
          aoDefinirTrofeus={mudarTrofeus}
          aoAlterarNivel={alterarNivel}
          modos={MODOS}
          aoDefinirModo={definirModo}
          aoRemover={DO_JOGO.has(emEdicao.nome) ? undefined : remover}
          aoFechar={fechar}
        />
      )}
      {criando && (
        <NovoBrawler
          brawlers={brawlers}
          modos={MODOS}
          aoAdicionar={adicionar}
          aoFechar={() => setCriando(false)}
        />
      )}
      {podeDesfazer && ultimo && !festa && (
        <Desfazer
          registro={ultimo}
          aoDesfazer={() => {
            desfazer()
            esconderDesfazer()
          }}
          aoSumir={esconderDesfazer}
        />
      )}
      {festa && <Comemoracao nome={festa} aoFechar={fecharFesta} />}
    </>
  )
}
