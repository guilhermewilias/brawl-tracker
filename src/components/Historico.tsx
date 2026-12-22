import { useMemo } from 'react'
import { evolucao, ganhos, type Registro } from '../calc'
import { diaEHora, sinal, numero } from '../formato'
import Grafico from './Grafico'

export default function Historico({ historico, total }: { historico: Registro[]; total: number }) {
  // Recalcula a cada mudança; "agora" só importa para saber que dia é hoje.
  const { g, pontos } = useMemo(() => {
    const agora = new Date()
    return { g: ganhos(historico, agora), pontos: evolucao(historico, total, agora) }
  }, [historico, total])

  return (
    <section id="historico" className="historico" aria-labelledby="historico-titulo">
      <h2 id="historico-titulo">Histórico</h2>
      {historico.length === 0 ? (
        <p className="historico-vazio">
          Ainda sem partidas. Toque em +8 ou −5 em um brawler e o gráfico começa aqui.
        </p>
      ) : (
        <>
          <dl className="ganhos">
            {([['Hoje', g.hoje], ['Últimos 7 dias', g.semana], ['Desde o início', g.total]] as const).map(
              ([nome, valor]) => (
                <div key={nome}>
                  <dt>{nome}</dt>
                  <dd>{sinal(valor)}</dd>
                </div>
              ),
            )}
          </dl>
          <Grafico pontos={pontos} />
          <details>
            <summary>Últimas mudanças</summary>
            <table>
              <thead>
                <tr><th>Quando</th><th>Brawler</th><th>Troféus</th><th>Saldo</th></tr>
              </thead>
              <tbody>
                {historico.slice(-30).reverse().map((r, i) => (
                  <tr key={historico.length - i}>
                    <td>{diaEHora(r.data)}</td>
                    <td>{r.brawler}</td>
                    <td>{numero(r.depois)}</td>
                    <td>{sinal(r.depois - r.antes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  )
}
