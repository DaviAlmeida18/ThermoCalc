# ThermoCalc — execução local

Esta é uma cópia local do projeto exportado. A versão publicada na Base44 não foi alterada por estas correções.

## Requisitos

- Windows 11, incluindo a versão 24H2
- Node.js LTS instalado (inclui `npm`)
- Conexão com a internet para consultar o PVGIS durante a execução

## Executar

Abra o PowerShell na pasta do projeto e rode:

```powershell
npm install
npm run dev
```

Abra o endereço mostrado pelo Vite, normalmente `http://localhost:5173`.

Para visualizar o Estúdio sem configurar a autenticação Base44, abra `http://localhost:5173/CargaTermica?preview=1`. Esse modo é somente de desenvolvimento local, não é ativado em produção e não altera o fluxo normal de autenticação.

### Executar com um clique no Windows

Depois de extrair o ZIP inteiro, dê duplo clique em `ABRIR-THERMOCALC.bat` na raiz da pasta extraída. Alternativamente, abra a subpasta `Calculadora_Termica` e execute `INICIAR-THERMOCALC.bat`. O arquivo verifica se o Node.js está instalado, executa `npm install` somente se necessário, inicia o Vite e abre o Estúdio automaticamente. Para encerrar o programa, volte à janela preta que foi aberta e pressione `Ctrl+C`.

O lançador não usa `timeout /t`, pois algumas instalações do Windows têm o `timeout` Unix do Git no `PATH`; nesse caso, o comando antigo produzia `timeout: invalid time interval '/t'` e podia terminar com `Acesso negado`. O navegador é aberto diretamente e aguarda brevemente enquanto o Vite inicia.

Não mova o arquivo `.bat` para fora da pasta extraída: ele precisa localizar o `package.json` do projeto. A versão corrigida também detecta automaticamente a subpasta `Calculadora_Termica` quando o lançador da raiz é usado.

O endpoint local `/api/pvgis/tmy` é um proxy do Vite para o endpoint oficial do PVGIS. Ele funciona durante `npm run dev` e evita a chamada direta do navegador, que seria bloqueada por CORS. Não foi criado backend adicional.

## Validação

```powershell
npm run lint
npm run typecheck
npm run build
npm run verify:thermal
```

O script `verify:thermal` verifica os pontos críticos da migração: proxy PVGIS, TMY real no fluxo anual/BIN, ausência de fallback sintético e linguagem do modelo simplificado.

## O que foi corrigido

- O cálculo anual e o BIN usam TMY real importado do PVGIS ou arquivo climático importado; não há fallback silencioso por senoide.
- O BIN contabiliza as horas processadas, inclusive temperaturas fora das faixas exibidas.
- O motor do Estúdio é identificado como aproximação simplificada baseada em conceitos ASHRAE. Ele não declara conformidade integral com ASHRAE RTS/CLTD.
- A ventilação calcula parcelas sensível, latente e total por diferença de entalpia.
- Quando disponível, a radiação por orientação do PVGIS é usada; sem essa série, a transposição da radiação horizontal é explicitamente uma aproximação.

## Dependências Base44 ainda presentes

A migração do fluxo meteorológico e dos cálculos foi feita para execução local, mas esta cópia ainda contém fluxos antigos de autenticação, projetos salvos e algumas integrações que usam `@base44/sdk`. Portanto, ela não é uma migração completa da conta/banco de dados Base44. Esses fluxos podem exigir configuração do projeto original ou migração posterior para armazenamento local.

## Desenvolvimento

O arquivo `package-lock.json` é gerado pelo `npm install` e deve ser mantido para instalações reproduzíveis. Não inclua `node_modules` nem `dist` no compartilhamento do código-fonte.
