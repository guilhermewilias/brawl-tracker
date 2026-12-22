import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import iniciais from './data/brawlers.json'
import {
  adicionarBrawler, desfazerUltima, mudarModo, removerBrawler,
  evolucao, ganhos, marcas,
  fase, faltamPara1k, filtrar, lerTrofeus, listarModos, mudarNivel, mudarTrofeus, ordenar, passouDe1k,
  porcentagem, prestigio, resumo, SEM_FILTROS, sugestoes, type Filtros,
} from './calc'
import { corpoDe, retratoDe } from './retratos'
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
    const novo = mudarTrofeus(inicial, 'Amber', 896, '2026-12-22T12:00:00.000Z')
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

describe('fase 2', () => {
  const com = (f: Partial<Filtros>) => filtrar(iniciais, { ...SEM_FILTROS, ...f })

  it('filtra por fase e as fases somam 109', () => {
    const fases = [1, 2, 3, 4, 'concluido'] as const
    expect(fases.map((f) => com({ fase: f }).length)).toEqual([6, 30, 9, 40, 24])
  })

  it('filtra por modo juntando os "(testar)" e "(já testado)"', () => {
    expect(listarModos(iniciais)).toEqual([
      'Combate', 'Fute-Brawl', 'Nocaute', 'Pique-Gema', 'Recompensa', 'Roubo', 'Zona Estratégica',
    ])
    expect(com({ modo: 'Fute-Brawl' })).toHaveLength(18)
    expect(com({ modo: 'Fute-Brawl', fase: 1 }).map((b) => b.nome)).toEqual(['Fang'])
  })

  it('busca sem ligar para acento, hífen ou maiúscula', () => {
    expect(com({ busca: 'EUGENIO' }).map((b) => b.nome)).toEqual(['Eugênio'])
    expect(com({ busca: '8bit' }).map((b) => b.nome)).toEqual(['8-Bit'])
    expect(com({ busca: '  ' })).toHaveLength(109)
  })

  it('sugere os 5 de nível 11 mais perto de 1k', () => {
    expect(sugestoes(iniciais).map((b) => b.nome)).toEqual(['Amber', 'Starr Nova', 'Fang', 'Chester', '8-Bit'])
  })

  it('só comemora ao cruzar 1.000', () => {
    expect([passouDe1k(992, 1000), passouDe1k(1000, 1008), passouDe1k(990, 998), passouDe1k(1003, 998)])
      .toEqual([true, false, false, false])
  })
})

describe('retratos', () => {
  const existe = (url?: string) => !!url && existsSync(`public/${url.slice(url.indexOf('brawlers/'))}`)

  it('todo brawler com código tem os arquivos, sem repetir foto', () => {
    const comFoto = iniciais.filter((b) => retratoDe(b.nome))
    expect(comFoto.filter((b) => !existe(retratoDe(b.nome)))).toEqual([])
    expect(comFoto.filter((b) => corpoDe(b.nome) && !existe(corpoDe(b.nome)))).toEqual([])
    expect(new Set(comFoto.map((b) => retratoDe(b.nome))).size).toBe(comFoto.length)
  })

  it('só faltam as fotos que ainda não identificamos', () => {
    expect(iniciais.filter((b) => !retratoDe(b.nome)).map((b) => b.nome).sort())
      .toEqual(['Cosmo', 'Nori', 'Vince', 'Wendy'])
  })
})

describe('alimentar o site', () => {
  it('desfazer volta os troféus e limpa o histórico', () => {
    const duas = mudarTrofeus(mudarTrofeus(inicial, 'Amber', 896, 'a'), 'Fang', 807, 'b')
    const uma = desfazerUltima(duas)
    expect(uma.historico).toHaveLength(1)
    expect(desfazerUltima(uma)).toEqual(inicial)
    expect(desfazerUltima(inicial)).toBe(inicial)
  })

  it('troca o modo', () => {
    const novo = mudarModo(inicial, 'Dynamike', 'Roubo')
    expect(novo.brawlers.find((b) => b.nome === 'Dynamike')?.modo).toBe('Roubo')
  })

  it('adiciona, recusa repetido e remove', () => {
    const novo = { nome: ' Zé ', trofeus: 10, nivel: 1, modo: null }
    const com = adicionarBrawler(inicial, novo)
    expect(com.brawlers).toHaveLength(110)
    expect(adicionarBrawler(com, { ...novo, nome: 'ZE' })).toBe(com)
    expect(adicionarBrawler(inicial, { ...novo, nome: ' - ' })).toBe(inicial)
    expect(interpretar(JSON.stringify(com))).toEqual(com)
    expect(removerBrawler(com, 'Zé')).toEqual(inicial)
  })
})

describe('histórico', () => {
  const em = (dia: number, hora: number) => new Date(2026, 11, dia, hora).toISOString()
  const r = (dia: number, hora: number, delta: number) =>
    ({ brawler: 'Amber', antes: 100, depois: 100 + delta, data: em(dia, hora) })
  const historico = [r(10, 12, 50), r(16, 0, 8), r(20, 23, -5), r(22, 1, 8), r(22, 9, 8)]
  const agora = new Date(2026, 11, 22, 15)

  it('soma hoje, 7 dias e total pelo dia local', () => {
    expect(ganhos(historico, agora)).toEqual({ hoje: 16, semana: 19, total: 69 })
    expect(ganhos([], agora)).toEqual({ hoje: 0, semana: 0, total: 0 })
  })

  it('evolução cobre todos os dias e termina no total atual', () => {
    const p = evolucao(historico, 1069, agora)
    expect(p).toHaveLength(14)
    expect(p[0]).toEqual({ dia: new Date(2026, 11, 9), total: 1000 })
    expect(p.at(-1)).toEqual({ dia: new Date(2026, 11, 22), total: 1069 })
    expect(p[11].total).toBe(1053)
    expect(evolucao([], 10, agora)).toEqual([])
  })

  it('eixo cobre os valores com marcas redondas', () => {
    expect(marcas(1000, 1069)).toEqual([1000, 1050, 1100])
    expect(marcas(5, 5)).toEqual([4, 6])
    for (const [a, b] of [[54390, 54398], [0, 60000], [54393, 54390.5]] as const) {
      const m = marcas(Math.min(a, b), Math.max(a, b))
      expect(m[0]).toBeLessThanOrEqual(Math.min(a, b))
      expect(m.at(-1)).toBeGreaterThanOrEqual(Math.max(a, b))
    }
  })

  it('recusa backup com data inválida ou brawler duplicado', () => {
    expect(interpretar(JSON.stringify({ ...inicial, historico: [{ ...historico[0], data: 'x' }] }))).toBeNull()
    expect(interpretar(JSON.stringify({ ...inicial, brawlers: [...iniciais, iniciais[0]] }))).toBeNull()
  })
})
