import { useCallback, useEffect, useRef, useState } from 'react'
import {
  adicionarBrawler, desfazerUltima, mudarModo, mudarNivel, mudarTrofeus, removerBrawler, type Brawler, type Estado,
} from './calc'
import { CHAVE, carregar, salvar } from './storage'

export function useTracker() {
  const [estado, setEstado] = useState(carregar)
  const [erroAoSalvar, setErroAoSalvar] = useState(false)
  const atual = useRef(estado)

  // Salva na hora do toque, sem esperar o React renderizar.
  const aplicar = useCallback((mudar: (e: Estado) => Estado) => {
    const novo = mudar(atual.current)
    if (novo === atual.current) return
    atual.current = novo
    setEstado(novo)
    setErroAoSalvar(!salvar(novo))
  }, [])

  useEffect(() => {
    // Pede ao navegador para não apagar os dados quando faltar espaço.
    navigator.storage?.persist?.().catch(() => {})
    // Se o site estiver aberto em outra aba, acompanha o que for salvo lá.
    const aoMudar = (e: StorageEvent) => {
      if (e.key !== CHAVE) return
      atual.current = carregar()
      setEstado(atual.current)
    }
    window.addEventListener('storage', aoMudar)
    return () => window.removeEventListener('storage', aoMudar)
  }, [])

  return {
    ...estado,
    erroAoSalvar,
    definirTrofeus: useCallback(
      (nome: string, valor: number) =>
        aplicar((e) => mudarTrofeus(e, nome, valor, new Date().toISOString())),
      [aplicar],
    ),
    alterarNivel: useCallback(
      (nome: string, delta: number) => aplicar((e) => mudarNivel(e, nome, delta)),
      [aplicar],
    ),
    definirModo: useCallback(
      (nome: string, modo: string | null) => aplicar((e) => mudarModo(e, nome, modo)),
      [aplicar],
    ),
    adicionar: useCallback((b: Brawler) => aplicar((e) => adicionarBrawler(e, b)), [aplicar]),
    remover: useCallback((nome: string) => aplicar((e) => removerBrawler(e, nome)), [aplicar]),
    substituir: useCallback((novo: Estado) => aplicar(() => novo), [aplicar]),
    desfazer: useCallback(() => aplicar(desfazerUltima), [aplicar]),
  }
}
