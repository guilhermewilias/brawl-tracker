const formato = new Intl.NumberFormat('pt-BR')
export const numero = (n: number) => formato.format(n)
