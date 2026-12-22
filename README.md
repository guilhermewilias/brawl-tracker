# Brawl Tracker

Site pessoal para acompanhar troféus do Brawl Stars. Vite + React + TypeScript, sem backend: os dados ficam no `localStorage` do navegador.

```bash
npm install
npm run dev     # mostra também o endereço "Network", para abrir no celular pelo mesmo Wi-Fi
npm test        # confere os cálculos com os dados iniciais
npm run build
```

- `src/data/brawlers.json`: carga inicial dos 109 brawlers
- `src/calc.ts`: toda a lógica de cálculo
- `src/storage.ts`: salvar e carregar

No ar em https://guilhermewilias.github.io/brawl-tracker/ (publica sozinho a cada push).

## Fases

- [x] Fase 1: painel, lista, edição rápida e ordenação
- [x] Fase 2: filtros, busca, sugestão do dia e comemoração
- [ ] Fase 3: histórico com gráfico e exportar/importar JSON

Projeto de fã, sem fins comerciais. Não é oficial nem endossado pela Supercell; veja a [Fan Content Policy](https://www.supercell.com/fan-content-policy).
