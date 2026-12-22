import { describe, expect, it } from 'vitest'
import iniciais from './data/brawlers.json'
import {
  fase, faltamPara1k, lerTrofeus, mudarNivel, mudarTrofeus, ordenar, porcentagem, prestigio, resumo,
} from './calc'
import { interpretar } from './storage'

const inicial = { brawlers: iniciais, historico: [] }

describe('dados do anexo', () => {
  it('batem com os números do plano', () => {
    expect(resumo(iniciais)).toEqual({
      total: 54_390, faltamMeta: 5_610, com1k: 24, quantidade: 109, faltamTodos1k: 60_111,
    })
    expect(new Set(iniciais.map((b) => b.nome)).size).toBe(109)
  })
})

describe('cálculos', () => {
  it('prestígio e quanto falta', () => {
    expect([999, 1000, 2031].map(prestigio)).toEqual([0, 1, 2])
    expect([0, 999, 1000, 2031].map(faltamPara1k)).toEqual([1000, 1, 0, 0])
  })

  it('fases, inclusive nas bordas', () => {
    const f = (trofeus: number, nivel: number) => fase({ trofeus, nivel })
    expect([f(1000, 1), f(999, 11), f(650, 11), f(649, 11)]).toEqual(['concluido', 1, 1, 2])
    expect([f(700, 10), f(0, 8), f(0, 7), f(999, 1)]).toEqual([3, 3, 4, 4])
  })

  it('porcentagem não passa de 0–100', () => {
    expect([porcentagem(500, 1000), porcentagem(2031, 1000)]).toEqual([50, 100])
  })

  it('ordenações', () => {
    const perto = ordenar(iniciais, 'perto')
    expect(perto.slice(0, 3).map((b) => b.nome)).toEqual(['Amber', 'Starr Nova', 'Fang'])
    expect(perto.slice(-24).every((b) => b.trofeus >= 1000)).toBe(true)
    expect(ordenar(iniciais, 'menos').slice(0, 2).map((b) => b.nome)).toEqual(['Vince', 'Wendy'])
    expect(ordenar(iniciais, 'nome')[0].nome).toBe('8-Bit')
  })

  it('campo de troféus só aceita número inteiro', () => {
    expect(['0', ' 896 ', '', '-5', '1.5', 'abc'].map(lerTrofeus)).toEqual([0, 896, null, null, null, null])
  })
})

describe('edições', () => {
  it('mudar troféus atualiza o total e gera histórico', () => {
    const novo = mudarTrofeus(inicial, 'Amber', 896, '2026-12-22T12:00:00.000Z')
    expect(resumo(novo.brawlers).total).toBe(54_398)
    expect(novo.historico).toEqual([
      { brawler: 'Amber', antes: 888, depois: 896, data: '2026-12-22T12:00:00.000Z' },
    ])
  })

  it('valor igual não gera registro e troféu não fica negativo', () => {
    expect(mudarTrofeus(inicial, 'Amber', 888, '')).toBe(inicial)
    const zerado = mudarTrofeus(inicial, 'Vince', -5, '')
    expect(zerado.brawlers.find((b) => b.nome === 'Vince')?.trofeus).toBe(0)
  })

  it('nível fica entre 1 e 11', () => {
    const nivel = (nome: string, d: number) =>
      mudarNivel(inicial, nome, d).brawlers.find((b) => b.nome === nome)?.nivel
    expect([nivel('Ash', 1), nivel('Amber', 1), nivel('Vince', -1)]).toEqual([11, 11, 1])
  })
})

describe('dados salvos', () => {
  it('vão e voltam iguais', () => {
    const novo = mudarTrofeus(inicial, 'Amber', 896, 'x')
    expect(interpretar(JSON.stringify(novo))).toEqual(novo)
  })

  it('recusa conteúdo inválido', () => {
    for (const ruim of ['{', 'null', '{}', '{"brawlers":[],"historico":[]}', '{"brawlers":[{"nome":"X"}],"historico":[]}'])
      expect(interpretar(ruim)).toBeNull()
  })

  it('inclui brawler novo da carga inicial sem mexer nos salvos', () => {
    const semVince = { brawlers: iniciais.filter((b) => b.nome !== 'Vince'), historico: [] }
    expect(interpretar(JSON.stringify(semVince))?.brawlers).toHaveLength(109)
  })
})
