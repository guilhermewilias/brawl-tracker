const formato = new Intl.NumberFormat('pt-BR')
export const numero = (n: number) => formato.format(n)

/** Com sinal explícito: +112, −5, 0. */
export const sinal = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + numero(Math.abs(n))

const curto = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })
export const diaCurto = (d: Date) => curto.format(d)

const comHora = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
})
export const diaEHora = (iso: string) => comHora.format(new Date(iso))
