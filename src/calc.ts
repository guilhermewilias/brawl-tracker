export interface Brawler {
  nome: string
  trofeus: number
  nivel: number
  modo: string | null
}

export interface Registro {
  brawler: string
  antes: number
  depois: number
  /** Data em ISO 8601. */
  data: string
}

export type Fase = 1 | 2 | 3 | 4 | 'concluido'
export type Ordem = 'perto' | 'menos' | 'nome'

export const META_TOTAL = 60_000
export const META_BRAWLER = 1_000
export const NIVEL_MAX = 11
export const VITORIA = 8
export const DERROTA = -5

export const prestigio = (trofeus: number) => Math.floor(trofeus / META_BRAWLER)

export const faltamPara1k = (trofeus: number) => Math.max(0, META_BRAWLER - trofeus)

export function fase({ trofeus, nivel }: Pick<Brawler, 'trofeus' | 'nivel'>): Fase {
  if (trofeus >= META_BRAWLER) return 'concluido'
  if (nivel >= NIVEL_MAX) return trofeus >= 650 ? 1 : 2
  return nivel >= 8 ? 3 : 4
}

/** Progresso de 0 a 100, sem passar dos limites. */
export const porcentagem = (valor: number, meta: number) =>
  Math.min(100, Math.max(0, (valor / meta) * 100))

export function resumo(brawlers: Brawler[]) {
  const total = brawlers.reduce((soma, b) => soma + b.trofeus, 0)
  return {
    total,
    faltamMeta: Math.max(0, META_TOTAL - total),
    com1k: brawlers.filter((b) => b.trofeus >= META_BRAWLER).length,
    quantidade: brawlers.length,
    faltamTodos1k: brawlers.reduce((soma, b) => soma + faltamPara1k(b.trofeus), 0),
  }
}

const porNome = (a: Brawler, b: Brawler) => a.nome.localeCompare(b.nome, 'pt-BR')

export function ordenar(brawlers: Brawler[], ordem: Ordem): Brawler[] {
  const lista = [...brawlers]
  if (ordem === 'nome') return lista.sort(porNome)
  if (ordem === 'menos') return lista.sort((a, b) => a.trofeus - b.trofeus || porNome(a, b))
  // Quem já chegou no 1k vai para o fim: a lista serve para escolher quem jogar.
  return lista.sort(
    (a, b) =>
      Number(a.trofeus >= META_BRAWLER) - Number(b.trofeus >= META_BRAWLER) ||
      b.trofeus - a.trofeus ||
      porNome(a, b),
  )
}

/** Lê o que foi digitado no campo de troféus; null se não for um número válido. */
export function lerTrofeus(texto: string): number | null {
  const limpo = texto.trim()
  return /^\d{1,5}$/.test(limpo) ? Number(limpo) : null
}

export interface Estado {
  brawlers: Brawler[]
  historico: Registro[]
}

/** Muda os troféus de um brawler e registra no histórico (nada muda se o valor for igual). */
export function mudarTrofeus(estado: Estado, nome: string, valor: number, data: string): Estado {
  const depois = Math.max(0, Math.round(valor))
  const atual = estado.brawlers.find((b) => b.nome === nome)
  if (!atual || !Number.isFinite(depois) || atual.trofeus === depois) return estado
  return {
    brawlers: estado.brawlers.map((b) => (b === atual ? { ...b, trofeus: depois } : b)),
    historico: [...estado.historico, { brawler: nome, antes: atual.trofeus, depois, data }],
  }
}

export function mudarNivel(estado: Estado, nome: string, delta: number): Estado {
  return {
    ...estado,
    brawlers: estado.brawlers.map((b) =>
      b.nome === nome
        ? { ...b, nivel: Math.min(NIVEL_MAX, Math.max(1, b.nivel + delta)) }
        : b,
    ),
  }
}

/** Modo sem a observação entre parênteses: "Combate (testar)" vira "Combate". */
export const modoBase = (modo: string | null) => modo?.replace(/\s*\(.*\)\s*$/, '') ?? null

export const listarModos = (brawlers: Brawler[]) =>
  [...new Set(brawlers.map((b) => modoBase(b.modo)).filter((m) => m !== null))].sort((a, b) =>
    a.localeCompare(b, 'pt-BR'),
  )

export interface Filtros {
  busca: string
  fase: Fase | null
  modo: string | null
}

export const SEM_FILTROS: Filtros = { busca: '', fase: null, modo: null }

/** Ignora acentos, maiúsculas, espaços e hífens: "eugenio" acha Eugênio, "8bit" acha 8-Bit. */
const simplificar = (texto: string) =>
  texto.normalize('NFD').replace(/[^a-z0-9]/gi, '').toLowerCase()

export function filtrar(brawlers: Brawler[], filtros: Filtros): Brawler[] {
  const busca = simplificar(filtros.busca)
  return brawlers.filter(
    (b) =>
      simplificar(b.nome).includes(busca) &&
      (filtros.fase === null || fase(b) === filtros.fase) &&
      (filtros.modo === null || modoBase(b.modo) === filtros.modo),
  )
}

/** Nível 11, abaixo de 1k, os que menos faltam. */
export const sugestoes = (brawlers: Brawler[], quantidade = 5) =>
  ordenar(
    brawlers.filter((b) => b.nivel >= NIVEL_MAX && b.trofeus < META_BRAWLER),
    'perto',
  ).slice(0, quantidade)

export const passouDe1k = (antes: number, depois: number) =>
  antes < META_BRAWLER && depois >= META_BRAWLER

/** Desfaz a última mudança de troféus, tirando-a também do histórico. */
export function desfazerUltima(estado: Estado): Estado {
  const ultima = estado.historico.at(-1)
  if (!ultima) return estado
  return {
    brawlers: estado.brawlers.map((b) =>
      b.nome === ultima.brawler ? { ...b, trofeus: ultima.antes } : b,
    ),
    historico: estado.historico.slice(0, -1),
  }
}

export const mudarModo = (estado: Estado, nome: string, modo: string | null): Estado => ({
  ...estado,
  brawlers: estado.brawlers.map((b) => (b.nome === nome ? { ...b, modo } : b)),
})

/** Compara nomes sem ligar para acento ou maiúscula, para não cadastrar duas vezes. */
export const nomeRepetido = (brawlers: Brawler[], nome: string) =>
  brawlers.some((b) => simplificar(b.nome) === simplificar(nome))

export function adicionarBrawler(estado: Estado, novo: Brawler): Estado {
  const nome = novo.nome.trim()
  if (!simplificar(nome) || nomeRepetido(estado.brawlers, nome)) return estado
  return { ...estado, brawlers: [...estado.brawlers, { ...novo, nome }] }
}

export const removerBrawler = (estado: Estado, nome: string): Estado => ({
  brawlers: estado.brawlers.filter((b) => b.nome !== nome),
  historico: estado.historico.filter((r) => r.brawler !== nome),
})
