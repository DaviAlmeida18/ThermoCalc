# ThermoCalc — versão final local

Esta versão é independente do Base44 e usa armazenamento local do navegador para projetos, equipamentos e cálculos.

## Execução no Windows 11

1. Instale o Node.js LTS em <https://nodejs.org/>.
2. Extraia a pasta inteira.
3. Execute `INICIAR-THERMOCALC.bat`.
4. Na primeira execução, o script instala as dependências com `npm install`.
5. O navegador será aberto em `http://localhost:5173/CargaTermica?preview=1`.

Também é possível abrir a página inicial de projetos em `http://localhost:5173/` e a calculadora em `http://localhost:5173/CargaTermica`.

## Principais recursos desta versão

- Importação de TMY do PVGIS pelo proxy local do Vite.
- Persistência local de projetos, equipamentos e cálculos.
- Cálculo detalhado de carga térmica, BIN e performance sazonal.
- Coeficiente de degradação CD configurável.
- Participação percentual da carga atribuída a cada equipamento na performance sazonal.
- Diferenciação entre paredes com incidência direta e paredes sombreadas, mantendo a parcela difusa quando disponível.
- Aba final de relatório de simulação com tabelas, indicadores, gráficos e impressão/PDF.
- Aba de exportação de código removida.

## Observação sobre o pacote

`node_modules` e `dist` não são incluídos. O inicializador instala as dependências no próprio Windows, evitando incompatibilidade entre binários Linux e Windows e permitindo uma instalação limpa.

Para iniciar manualmente:

```bash
npm install
npm run dev -- --host 127.0.0.1
```
