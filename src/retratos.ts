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
  Wattson: 'Surge',
}

/**
 * Código de cada brawler no jogo (somado a 16000000), que dá o endereço fixo da foto.
 * Serve quando a lista da API não carrega. Só entram códigos conhecidos: quem não está aqui
 * depende da API, porque sigla é melhor do que a cara do brawler errado.
 */
const CODIGOS: Record<string, number> = {
  Shelly: 0, Colt: 1, Bull: 2, Brock: 3, Rico: 4, Spike: 5, Barley: 6, Jessie: 7, Nita: 8,
  Dynamike: 9, 'El Primo': 10, Mortis: 11, Corvo: 12, Poco: 13, Bo: 14, Piper: 15, Pam: 16,
  Tara: 17, Darryl: 18, Penny: 19, Frank: 20, Eugênio: 21, Tick: 22, Leon: 23, Rosa: 24, Carl: 25,
  Bibi: 26, '8-Bit': 27, Sandy: 28, Bea: 29, Emz: 30, 'Mister P': 31, Max: 32, Jacky: 34,
  Gale: 35, Nani: 36, Sprout: 37, Colette: 39, Amber: 40, Lou: 41, Byron: 42, Edgar: 43,
  Ruffs: 44, Stu: 45, Belle: 46, Squeak: 47, Grom: 48, Buzz: 49, Griff: 50, Ash: 51, Meg: 52,
  Lola: 53, Fang: 54, Eve: 56, Janet: 57, Bonnie: 58, Otis: 59, Sam: 60, Gus: 61, Buster: 62,
  Chester: 63, Gray: 64, Mandy: 65, 'R-T': 66, Willow: 67, Maisie: 68, Hank: 69, Cordelius: 70,
  Doug: 71, Pearl: 72, Chuck: 73, Charlie: 74, Mico: 75, Kit: 76, 'Larry e Lawrie': 77,
  Melodie: 78, Angelo: 79, Draco: 80, Lily: 81, Berry: 82, Clancy: 83, Moe: 84, Kenji: 85,
  Shade: 86, Juju: 87, Meeple: 89, Ollie: 90, Lumi: 91, Finx: 92, 'Jae-Yong': 93, Kaze: 94,
  Alli: 95, Trunk: 96, Mina: 97, Ziggy: 98, Pierce: 99, Gigi: 100, Glowy: 101, Sirius: 102,
  Najia: 103, Damian: 104, 'Starr Nova': 105, Bolt: 106, 'Sapos Voltaicos': 111,
  Wattson: 38, // Surge em inglês
}

export function retratoDe(retratos: Retratos, nome: string): string | undefined {
  const daApi = retratos[normalizar(EM_INGLES[nome] ?? nome)]
  if (daApi) return daApi
  const codigo = CODIGOS[nome]
  return codigo === undefined
    ? undefined
    : `https://cdn.brawlify.com/brawlers/borderless/${16_000_000 + codigo}.png`
}

/** Imagem de corpo inteiro; os brawlers mais novos ainda não têm. */
export const corpoInteiro = (retrato?: string) =>
  retrato?.includes('/brawlers/borderless/')
    ? retrato.replace('/borderless/', '/model/')
    : undefined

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
