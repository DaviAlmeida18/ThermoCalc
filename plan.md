# Plano de publicação do ThermoCalc

## Objetivo
Publicar o ThermoCalc como site permanente, independente do Base44, preservando o cálculo detalhado, importação do PVGIS, BIN Hours, cadastro local de equipamentos, performance sazonal ISO 16358-1:2013, projetos e exportações.

## Implementação

- Reutilizar o código React/Vite integrado existente.
- Ativar o modo local como padrão também no build publicado, evitando chamadas de autenticação e entidades Base44.
- Servir o frontend compilado em `dist` por um servidor Node mínimo.
- Manter o proxy `/api/pvgis/*` no servidor publicado para evitar CORS e encaminhar TMY/seriescalc ao PVGIS.
- Persistir projetos, cenários, equipamentos e cálculos no `localStorage` do navegador.
- Declarar as rotas do site em `public/manus-routes.json`.
- Configurar runtime de preview na porta 3000 e publicação por container com health check.

## Estrutura principal

- `src/pages`: telas CargaTermica, Projetos e Simulacao.
- `src/components/thermal`: formulários, cálculos, BIN, PVGIS, relatórios e performance sazonal.
- `src/lib/localData.js`: persistência local de projetos e simulações.
- `src/lib/equipamentos.js`: normalização do cadastro de equipamentos.
- `src/lib/iso16358.js`: motor ISO 16358-1:2013.
- `server.cjs`: servidor de produção, fallback SPA e proxy PVGIS.
- `Dockerfile`: instalação, build e execução do container publicado.
- `public/manus-routes.json`: manifesto das rotas navegáveis.

## Direção visual

**Engenharia Solar Modular**: interface técnica com blocos modulares, referências visuais a painéis solares e hierarquia clara para transformar dados climáticos em decisões de dimensionamento.

- Cores: laranja `#E87525` para ação e energia; azul `#123B5D` para confiança técnica.
- Tipografia: IBM Plex Sans quando disponível, com fallback sans-serif.
- Interação: feedback explícito para importação PVGIS, cálculos, persistência local e erros de validação.
