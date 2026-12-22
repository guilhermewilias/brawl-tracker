import iniciais from './data/brawlers.json'
import type { Brawler, Estado, Registro } from './calc'

export const CHAVE = 'brawl-tracker:v1'
export const INICIAL: Estado = { brawlers: iniciais, historico: [] }

const CHAVE_CORROMPIDO = 'brawl-tracker:corrompido'

const inteiro = (v: unknown, min: number, max: number) =>
  Number.isInteger(v) && (v as number) >= min && (v as number) <= max

const ehBrawler = (b: Brawler) =>
  typeof b?.nome === 'string' &&
  inteiro(b.trofeus, 0, 99_999) &&
  inteiro(b.nivel, 1, 11) &&
  (b.modo === null || typeof b.modo === 'string')

const ehRegistro = (r: Registro) =>
  typeof r?.brawler === 'string' &&
  Number.isInteger(r.antes) &&
  Number.isInteger(r.depois) &&
  typeof r.data === 'string' &&
  !Number.isNaN(Date.parse(r.data))

/** Valida o JSON salvo; null se não der para confiar nele. */
export function interpretar(texto: string): Estado | null {
  try {
    const d = JSON.parse(texto)
    if (!Array.isArray(d?.brawlers) || !d.brawlers.length || !d.brawlers.every(ehBrawler)) return null
    if (!Array.isArray(d.historico) || !d.historico.every(ehRegistro)) return null
    const nomes = new Set(d.brawlers.map((b: Brawler) => b.nome))
    if (nomes.size !== d.brawlers.length) return null
    const novos = iniciais.filter((b) => !nomes.has(b.nome))
    return { brawlers: [...d.brawlers, ...novos], historico: d.historico }
  } catch {
    return null
  }
}

export function carregar(): Estado {
  try {
    const texto = localStorage.getItem(CHAVE)
    if (texto) {
      const salvo = interpretar(texto)
      if (salvo) return salvo
      // Guarda uma cópia antes que o próximo salvamento sobrescreva.
      localStorage.setItem(CHAVE_CORROMPIDO, texto)
    }
  } catch {
    // Navegador bloqueou o armazenamento: segue com a carga inicial.
  }
  return INICIAL
}

export function salvar(estado: Estado): boolean {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado))
    return true
  } catch {
    return false
  }
}
