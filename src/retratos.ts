const API = 'https://api.brawlify.com/v1/brawlers'
const CHAVE = 'brawl-tracker:retratos'
const VALIDADE = 7 * 24 * 60 * 60 * 1000

export type Retratos = Record<string, string>

const normalizar = (nome: string) =>
  nome.normalize('NFD').replace(/[^a-z0-9]/gi, '').toUpperCase()

/** Nomes em português que são diferentes na API. */
const EM_INGLES: Record<string, string> = {
  Corvo: 'Crow',
  Eugênio: 'Gene',
  'Mister P': 'Mr. P',
  'Larry e Lawrie': 'Larry & Lawrie',
}

export const retratoDe = (retratos: Retratos, nome: string): string | undefined =>
  retratos[normalizar(EM_INGLES[nome] ?? nome)]

export async function buscarRetratos(): Promise<Retratos> {
  let antigos: Retratos = {}
  try {
    const cache = JSON.parse(localStorage.getItem(CHAVE) ?? 'null')
    if (cache?.retratos) {
      antigos = cache.retratos
      if (Date.now() - cache.em < VALIDADE) return antigos
    }
  } catch {
    // Cache ilegível: busca de novo.
  }
  try {
    const resposta = await fetch(API)
    if (!resposta.ok) return antigos
    const { list } = (await resposta.json()) as {
      list: { name: string; imageUrl?: string; imageUrl2?: string }[]
    }
    const retratos: Retratos = {}
    for (const b of list) {
      const url = b.imageUrl2 ?? b.imageUrl
      if (url) retratos[normalizar(b.name)] = url
    }
    try {
      localStorage.setItem(CHAVE, JSON.stringify({ em: Date.now(), retratos }))
    } catch {
      // Sem cache não tem problema: busca na próxima visita.
    }
    return retratos
  } catch {
    return antigos
  }
}
