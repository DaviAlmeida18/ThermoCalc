# METODOLOGIA DE CÁLCULO E DOCUMENTAÇÃO DO THERMOCALC

## Relatório técnico atualizado de implementação, hipóteses e rastreabilidade do código

**Autor:** Davi Almeida  
**Versão documentada:** versão local final com seleção de equipamento, performance sazonal e relatório final  
**Data:** dezembro de 2026  
**Aplicação:** React 18 + Vite 6 + JavaScript/JSX  
**Compatibilidade pretendida:** Windows 11 24H2 e navegador moderno

---

## Resumo

O ThermoCalc é uma aplicação web para estimativa de carga térmica, simulação horária e anual, geração de horas BIN, seleção de equipamentos de ar-condicionado e análise de performance sazonal. A versão documentada neste relatório mantém o cálculo horário baseado em conceitos de balanço térmico associados ao ASHRAE Handbook, utiliza dados meteorológicos TMY e séries orientadas do PVGIS, e incorpora um motor separado para o cálculo de resfriamento sazonal conforme as relações implementadas da ISO 16358-1:2013.

A aplicação é independente do Base44 no fluxo local: projetos, cenários, modelos de equipamentos e cálculos sazonais podem ser persistidos no `localStorage` do navegador. O cadastro de equipamentos aceita rotação fixa e variável, com capacidades e potências de ensaio a 35 °C e 29 °C. A aba Performance Sazonal calcula CSPF, CSEC, CSTL, horas de funcionamento, fator de utilização e adaptação PROPEE.

O relatório distingue conformidade conceitual de conformidade normativa. O motor de carga térmica é uma aproximação horária, não uma implementação integral dos métodos ASHRAE Heat Balance, Radiant Time Series ou CLTD/CLF. O motor ISO é uma implementação computacional das relações adotadas no projeto, mas a validação normativa final exige conferência contra a edição oficial da norma, dados certificados do fabricante e condições de ensaio aplicáveis.

**Palavras-chave:** carga térmica; HVAC; ASHRAE; PVGIS; TMY; BIN Hours; ISO 16358-1; CSPF; CSEC; React; persistência local.

---

# 1 INTRODUÇÃO

## 1.1 Objetivo

Documentar a metodologia efetivamente presente no código atual do ThermoCalc, sua arquitetura, os parâmetros de entrada, os fluxos de cálculo, a persistência local e as limitações técnicas conhecidas.

## 1.2 Escopo

O escopo compreende: cálculo detalhado de uma sala; simulação anual com até 8.760 horas climáticas; importação de TMY do PVGIS; séries de irradiância por orientação; cálculo BIN; cadastro de equipamentos; performance sazonal; projetos salvos; cenários; relatório final compilado e impressão/saída em PDF pelo navegador. A antiga aba de exportação de código não faz mais parte da interface.

O escopo não inclui a afirmação de que o software seja um certificador normativo, um programa oficial ASHRAE ou um substituto de projeto executivo assinado por profissional habilitado.

## 1.3 Estado atual da independência do Base44

O armazenamento local é realizado por chaves próprias do navegador. Os principais dados são:

| Dado | Mecanismo | Chave/estrutura |
|---|---|---|
| Projetos | `localStorage` | `thermocalc.local.projects.v1` |
| Simulações | `localStorage` | `thermocalc.local.simulations.v1` |
| Modelos de ar-condicionado | `localStorage` | `thermocalc.local.equipamentos.v1` |
| Cálculos sazonais | Estado do projeto e persistência local do projeto | `savedCalculations` |

A persistência é local ao perfil do navegador e ao computador. Ela não é uma conta multiusuário, não sincroniza automaticamente entre computadores e deve ser exportada ou copiada quando houver necessidade de backup.

---

# 2 DOCUMENTOS E REFERÊNCIAS TÉCNICAS

## 2.1 Referências principais

- ASHRAE. **2001 ASHRAE Fundamentals Handbook**. Capítulo 29 — *Nonresidential Cooling and Heating Load Calculations*. As referências de páginas deste relatório usam a paginação impressa do capítulo, especialmente as páginas 29.1–29.4 para conceitos gerais, 29.15 para temperatura sol-ar e as seções de ganhos solares, condução, pessoas, iluminação, equipamentos e ventilação.
- ISO. **ISO 16358-1:2013**. *Air-cooled air conditioners and air-to-air heat pumps — Testing and calculating methods for seasonal performance factors — Part 1: Cooling seasonal performance factor*. O código separa o motor sazonal em `src/lib/iso16358.js`.
- PVGIS/JRC. Endpoint TMY e endpoint `seriescalc`, usados pelo módulo `src/lib/clima.js` por meio de proxy local ou servidor de publicação.
- Tabelas de materiais e propriedades utilizadas no código: `src/components/thermal/MaterialsData.jsx`, com referências a conjuntos de materiais do Inmetro e imagens técnicas associadas.

## 2.2 Rastreabilidade entre requisito e código

| Função | Arquivo principal |
|---|---|
| Carga horária | `src/components/thermal/ThermalCalculations.jsx` |
| Cálculo anual | `src/components/thermal/AnnualCalculation.jsx` |
| BIN Hours | `src/components/thermal/BinHoursCalculator.jsx` |
| PVGIS e orientações | `src/lib/clima.js` |
| Temperatura sol-ar | `src/lib/solAir.js` |
| Materiais | `src/components/thermal/MaterialsData.jsx` |
| Equipamentos | `src/lib/equipamentos.js` |
| ISO 16358-1 | `src/lib/iso16358.js` |
| Cadastro de equipamento | `src/components/thermal/SelecaoEquipamento.jsx` |
| Resultado sazonal | `src/components/thermal/ResultadoSazonal.jsx` |
| Projetos locais | `src/lib/localData.js` e `src/pages/Projetos.jsx` |
| Inicialização Windows | `INICIAR-THERMOCALC.bat` |

---

# 3 ENTRADAS DO PROGRAMA

## 3.1 Localização e clima

O usuário informa latitude e longitude na interface. O fluxo climático deve permitir identificar o local do ambiente; a interface pode ser expandida para exibir explicitamente cidade, estado e país antes da consulta. A latitude e longitude são usadas para consultar o PVGIS. O TMY fornece temperatura, umidade relativa, radiação horizontal, radiação direta, radiação difusa e velocidade do vento.

A aplicação trabalha com 8.760 registros horários quando o TMY possui o ano completo. A data climática não deve ser confundida com uma previsão meteorológica: TMY é uma representação típica de longo prazo, não uma série de previsão para um dia específico.

## 3.2 Geometria e condições internas

Entradas principais:

- comprimento, largura e altura do ambiente;
- áreas de paredes, teto, piso e janelas;
- orientações das superfícies;
- materiais e acabamentos;
- número de pessoas;
- vazão de ar ou renovações por hora;
- potência de iluminação;
- potência de equipamentos;
- temperatura de conforto;
- umidade interna adotada;
- cronograma de operação.

O usuário também deve considerar os parâmetros técnicos de referência abaixo ao selecionar ou cadastrar uma solução construtiva:

| Parâmetro | Aplicação no programa | Unidade típica |
|---|---|---|
| Transmitância térmica `U` | Paredes, cobertura, piso e vidros | W/(m²·K) |
| Absortância solar `α` | Acabamentos de paredes e cobertura | adimensional |
| Fator solar/SHGC | Vidros e ganhos solares | adimensional |
| Capacidade térmica | Tabelas de parede e cobertura | kJ/(m²·K) ou valor de referência do catálogo |
| Temperatura externa | TMY PVGIS hora a hora | °C |
| Temperatura de conforto | Condição interna | °C |
| Diferencial de temperatura | `T_ext − T_conforto` ou diferença sol-ar | K |
| Radiação solar | Ganhos em paredes, cobertura e vidros | W/m² |

## 3.3 Tabelas de materiais

O arquivo `MaterialsData.jsx` contém 42 tipos de paredes, 31 tipos de cobertura, materiais de piso, acabamentos e tipos de vidro. A seleção carrega `U`, capacidade térmica, absortância ou SHGC conforme o tipo.

A tabela abaixo é uma orientação de uso, não substitui o catálogo ou a composição real da parede:

| Elemento | O que consultar | Como usar |
|---|---|---|
| Parede de alvenaria | `U`, capacidade térmica e absortância do acabamento | Selecionar a composição mais próxima e conferir o catálogo |
| Parede drywall com lã de vidro | `U` da composição completa, não somente da placa | Cadastrar ou selecionar composição equivalente |
| Cobertura metálica ou laje | `U`, capacidade térmica e absortância externa | Usar acabamento claro/escuro conforme a superfície real |
| Vidro incolor | `U` e fator solar/SHGC | Selecionar espessura e tipo de vidro |
| Vidro com película Dyed Film | Fator solar do conjunto vidro + película | Não usar o SHGC do vidro sem película |
| Vidro Low-E | `U` e SHGC do conjunto | Conferir orientação, esquadria e sombreamento |

**Limitação atual:** a capacidade térmica é armazenada como propriedade de material, mas o cálculo horário atual não resolve uma equação dinâmica de armazenamento térmico. Portanto, o valor serve para referência e futura evolução, não para uma simulação transiente completa.

---

# 4 METODOLOGIA DA CARGA TÉRMICA

## 4.1 Geometria

A área de piso é calculada por:

`A_piso = comprimento × largura`

O volume é:

`V = comprimento × largura × altura`

A área do teto é normalmente igual à área de piso. As áreas das paredes podem ser informadas individualmente para preservar orientações distintas como N, NE, L, SE, S, SO, O e NO.

## 4.2 Condução

Para superfícies opacas, o código utiliza a forma elementar:

`Q_cond = U × A × max(0, ΔT)`

Na parede, `ΔT` é a diferença entre a temperatura sol-ar e a temperatura de conforto. No piso, o programa estima uma temperatura de solo simplificada:

`T_solo = 0,6 × T_ext + 0,4 × 18`

A carga de piso ainda recebe um fator de 0,5, hipótese simplificada que deve ser revista para projetos de maior rigor.

A formulação está alinhada ao conceito simplificado `q = U A Δt` discutido no ASHRAE Handbook, cap. 29, p. 29.1–29.2, mas não representa o atraso térmico completo da envoltória.

## 4.3 Temperatura sol-ar

Para uma superfície exposta, o módulo `src/lib/solAir.js` calcula uma temperatura sol-ar com temperatura externa, absortância, irradiância e correção de onda longa. A forma conceitual é:

`T_sol-ar = T_ext + (α × I / h_o) − (εΔR / h_o)`

A implementação usa a correção equivalente definida pelo projeto: paredes verticais sem termo horizontal de céu e cobertura horizontal exposta com correção de aproximadamente 4 K. A referência conceitual é a seção *Sol-Air Temperature* do ASHRAE Handbook, cap. 29, p. 29.15.

## 4.4 Radiação, orientação e incidência solar direta

A prioridade é usar `radiation_by_orientation[orientação]`, obtida pelo endpoint `seriescalc` do PVGIS. Assim, uma parede sudoeste pode receber uma série orientada para azimute de interface 225°; o módulo converte essa orientação para a convenção PVGIS.

Conversões principais:

- Norte, interface 0°, para aspecto PVGIS próximo de 180°;
- Leste, interface 90°, para aspecto PVGIS próximo de −90°;
- Sudoeste, interface 225°, para aspecto PVGIS próximo de 45°;
- Noroeste, interface 315°, para aspecto PVGIS próximo de 135°.

Se não houver série orientada, o programa usa um fallback aproximado com radiação direta, difusa, fator de orientação e fator horário. Esse fallback é marcado conceitualmente como aproximação, não como irradiância exata do plano da fachada.

Cada parede possui ainda o campo `incidencia_solar`, controlado individualmente no formulário por uma caixa “Sol direto”. Quando verdadeiro, a parede recebe o feixe direto orientado, além da parcela difusa. Quando falso, o feixe direto é excluído, mas a parcela difusa disponível continua sendo considerada. Assim, uma parede sombreada não é tratada como se estivesse sem qualquer troca radiativa, e uma parede ensolarada não é tratada como uma superfície isotérmica. A irradiância resultante altera a temperatura sol-ar e, por consequência, a parcela de condução da parede:

`I_parede = I_direta,orientada + I_difusa` (com incidência direta)

`I_parede = I_difusa` (sem incidência direta)

Essa decisão é uma aproximação de engenharia coerente com a distinção entre feixe direto e radiação difusa. Ela não substitui um modelo de sombreamento geométrico, que exigiria obstruções, entorno construído, árvores e cálculo solar espacial.

A seleção geral de fachadas permanece disponível como referência para importação e exportação de dados climáticos, mas não sobrescreve mais a configuração de cada parede durante o cálculo. Projetos antigos que não possuíam o campo `incidencia_solar` são interpretados como expostos ao sol direto, preservando o comportamento anterior; novos projetos podem desmarcar a exposição de qualquer parede de forma independente.

## 4.5 Janelas

Para janelas, o programa calcula condução e ganho solar:

`Q_janela,cond = U_vidro × A × max(0, T_ext − T_conforto)`

`Q_janela,solar = A × SHGC × I_orientada × fator_sombreamento`

A carga total da janela é a soma das parcelas de condução e solar.

## 4.6 Pessoas, iluminação e equipamentos

Para trabalho leve, as hipóteses atuais são:

- pessoa sensível: 80 W;
- pessoa latente: 110 W;
- pessoa total: 190 W;
- iluminação: 100% da potência elétrica informada;
- equipamentos: 100% da potência elétrica informada.

A alteração para 100% na iluminação evita a subestimação que existia quando era aplicado um fator 0,8.

## 4.7 Ventilação por entalpia

O programa calcula a entalpia do ar úmido por uma equação simplificada de pressão de saturação, razão de umidade e calor latente. A vazão mássica é:

`m_dot = (vazão_m³/h ÷ 3600) × ρ_ar`

A carga total de ventilação usa:

`Q_vent,total = m_dot × max(0, h_ext − h_int) × 1000`

Além disso, o componente separa parcela sensível e parcela latente para apresentação:

`Q_sensível = m_dot × c_p,ar × max(0, T_ext − T_int) × 1000`

`Q_latente = max(0, Q_total − Q_sensível)`

Essa separação é compatível com a preocupação da ASHRAE em distinguir ganhos sensíveis e latentes, mas a psicrometria implementada é simplificada.

## 4.8 Total horário

O total horário é organizado em:

`Q_envelope = paredes + janelas + teto + piso + ventilação`

`Q_internas = pessoas + iluminação + equipamentos`

`Q_total = Q_envelope + Q_internas`

A função `calculatePeriodThermalLoad()` aplica a mesma rotina a cada hora e calcula carga máxima, média, equivalente em BTU/h e toneladas de refrigeração.

---

# 5 PVGIS E ORIENTAÇÕES SOLARES

## 5.1 Fluxo de importação

1. O usuário informa latitude e longitude.
2. O programa identifica orientações de paredes e janelas selecionadas.
3. O TMY é consultado no endpoint `/api/pvgis/tmy`.
4. Cada orientação é consultada no endpoint `/api/pvgis/seriescalc`.
5. O código soma `Gb(i) + Gd(i) + Gr(i)` para obter a irradiância no plano inclinado.
6. Os valores são anexados a cada hora em `radiation_by_orientation`.
7. O cálculo térmico consome a série correspondente à orientação.

Durante o desenvolvimento, o proxy é configurado pelo Vite. Na publicação permanente, o servidor Node `server.cjs` encaminha `/api/pvgis/*` ao JRC/PVGIS para preservar a mesma arquitetura sem CORS direto no navegador.

## 5.2 Limitações do PVGIS

O PVGIS retorna irradiância calculada para o plano solicitado; ele não mede a radiação específica de cada parede. A precisão depende do modelo meteorológico, localização, ano selecionado, obstruções e da representação da superfície. O programa não modela automaticamente edifícios vizinhos, sombras detalhadas, árvores ou geometria 3D de obstrução.

---

# 6 CÁLCULO ANUAL E BIN HOURS

## 6.1 Simulação anual

`calculateAnnualThermalLoad()` usa o TMY importado ou consulta o PVGIS. Para cada registro, chama `calculateHourlyThermalLoad()`, salva carga, temperatura, radiação, parcelas da envoltória e parcelas internas. Ao final, agrega estatísticas mensais e anuais.

O cálculo não usa uma senoide sintética como fonte principal quando não há clima: a aplicação exige TMY importado ou dados climáticos carregados para realizar o cálculo térmico anual.

## 6.2 BIN Hours

O BIN agrupa horas por faixas ou temperaturas médias. Cada BIN contém temperatura e número de horas. A carga equivalente é obtida a partir da temperatura representativa e ponderada pelo número de horas.

As horas BIN podem ser usadas como entrada do motor ISO 16358. A qualidade do resultado depende de o BIN ser derivado de uma série TMY adequada e de o horário de operação estar corretamente representado.

---

# 7 SELEÇÃO DE EQUIPAMENTO

## 7.1 Cadastro

A aba `SelecaoEquipamento` utiliza `EquipamentoForm`, `TabelaCondicoes` e `ModelosSalvos`. O formulário aceita:

- marca e modelo;
- capacidade nominal em BTU/h;
- rotação fixa ou variável;
- capacidade e potência a 35 °C em plena carga;
- capacidade e potência a 29 °C em plena carga para rotação fixa;
- capacidade e potência parcial a 35 °C e 29 °C para rotação variável.

## 7.2 Normalização

`formParaEquipamento()` converte texto numérico com vírgula decimal e cria o objeto consumido pelo motor ISO. `equipamentoParaForm()` permite editar modelos existentes. O EER de referência é:

`EER = capacidade / potência`

A unidade da capacidade usada no motor é watt; a capacidade nominal em BTU/h é exibida como informação comercial.

## 7.3 Persistência e ações

Os modelos ficam na chave `thermocalc.local.equipamentos.v1`. A interface permite salvar, carregar, atualizar, excluir, usar no projeto e remover do projeto. A persistência não depende da API Base44.

---

# 8 PERFORMANCE SAZONAL ISO 16358-1:2013

## 8.1 Parâmetros padrão

O módulo `src/lib/iso16358.js` define:

- `t0 = 20 °C`: valor padrão da biblioteca para temperatura sem carga de resfriamento; na performance sazonal, o motor substitui esse valor pela `temperaturaConforto` gravada no cenário;
- `t100 = 35 °C`: temperatura de carga máxima de referência;
- `CD = 0,25`: coeficiente de degradação inicial, editável pelo usuário entre 0 e 1;
- `K_CAP_29 = 1,077`: fator padrão de capacidade a 29 °C;
- `K_POT_29 = 0,914`: fator padrão de potência a 29 °C.

Quando o usuário não fornece os valores de 29 °C permitidos pela lógica do formulário, o motor completa os parâmetros e registra a hipótese em `padroes`.

## 8.2 Curvas de capacidade e potência

Entre os ensaios de 35 °C e 29 °C, o motor usa interpolação linear:

`φ(t) = φ_35 + ((φ_29 − φ_35) / 6) × (35 − t)`

`P(t) = P_35 + ((P_29 − P_35) / 6) × (35 − t)`

Para rotação variável, são mantidas curvas adicionais de carga parcial.

## 8.3 Carga definida e ponto de operação

A carga definida é determinada por uma reta entre `t0` e `t100`:

`L_c(t) = max(0, A × (t − t0))`

O motor classifica cada ponto como desligado, cíclico, modulando ou plena carga. Para rotação fixa, a energia parcial usa o fator de carga parcial:

`FPL = 1 − CD × (1 − X)`

`E = X × P × n / FPL`

Em qualquer regime, se `T_ext ≤ temperaturaConforto`, o ponto é classificado como `desligado`, com carga atendida e energia elétrica iguais a zero. Essa regra também prevalece quando existem cargas internas positivas no registro horário: o motor não contabiliza resfriamento abaixo ou na temperatura de conforto definida pelo usuário.

Para rotação variável, quando a carga está entre os regimes parcial e pleno, o EER é interpolado conforme a temperatura no modo ISO ou conforme a carga no modo horário.

## 8.4 Indicadores

As linhas resultantes são resumidas por:

`CSTL = Σ carga atendida / 1000`

`CSEC = Σ energia elétrica / 1000`

`CSPF = Σ carga atendida / Σ energia elétrica`

Também são exibidos horas totais, horas de funcionamento, fator de utilização e potência média para a adaptação PROPEE.

O resultado sazonal também expõe o **COP nominal de referência a 35 °C**, calculado por:

`COP_35 = capacidade_35 / potência_35`

Esse COP é um indicador de uma condição de ensaio específica e usa a capacidade térmica e a potência elétrica informadas para plena carga a 35 °C. Ele não é o CSPF, que considera a operação ao longo da estação, nem é o FU PROPEE, que representa a utilização média da potência elétrica instalada durante as horas de funcionamento. A potência de referência do FU é a potência elétrica `potência_35`, não a capacidade térmica nem o COP isoladamente.

## 8.5 BIN e hora a hora

- **BIN:** usa `calcularBins()`, que transforma cada faixa em um ponto ISO ponderado pelas horas.
- **Horário:** usa `calcularHorario()`, que lê temperatura e carga de cada hora, aceitando os formatos `temperature/load` e `temperaturaExterna/totais.total`.

Antes do cálculo horário, o cenário é filtrado pelo seu `operatingSchedule`: dias da semana, meses ativos e faixa de horas. A convenção é intervalo semiaberto `[horaInicio, horaFim)`: portanto, `08:00–17:00` representa as nove horas 08, 09, 10, 11, 12, 13, 14, 15 e 16. Em um TMY de 2011, com segunda a sexta durante todo o ano, isso corresponde a 260 dias úteis × 9 h = 2.340 horas de cronograma. A hora final não é incluída para evitar a interpretação de 08–17 como dez horas.

É importante distinguir três contagens: **horas do cronograma** são todas as horas que passam pelo filtro de calendário; **horas com demanda de resfriamento** são apenas as que permanecem com temperatura acima do conforto e carga positiva; e **horas totais do BIN** são as horas climáticas agrupadas, inclusive as faixas abaixo do setpoint. Assim, o BIN conserva a distribuição climática do período, mas sua carga e energia são zeradas abaixo ou no conforto. O FU PROPEE usa as horas efetivas com carga positiva (`horasFuncionamento`), e não simplesmente todas as horas do calendário.

Antes de enviar a carga ao motor, o usuário pode definir a participação do equipamento no atendimento do ambiente entre 0% e 100%. O motor aplica o fator:

`L_equipamento = L_cenário × (percentual_carga ÷ 100)`

Essa participação representa a parcela da carga térmica atribuída à máquina, sem reduzir sua capacidade nominal cadastrada. O percentual é armazenado com o cálculo salvo e restaurado quando o cálculo é carregado.

A tela `ResultadoSazonal` apresenta COP nominal, CSPF, CSEC, CSTL, horas de funcionamento, temperatura de corte, FU PROPEE, CD utilizado, percentual de carga atendida e tabela por faixa de temperatura. O texto de interpretação informa explicitamente que o cronograma é aplicado antes do cálculo e que não há consumo quando a temperatura está no conforto ou abaixo dele.

## 8.6 Limitações normativas

O módulo não substitui ensaio de laboratório, certificado de fabricante ou auditoria normativa. A seleção de fatores padrão deve ser revisada quando houver dados completos do equipamento. Equipamentos com curvas não lineares, limites de capacidade mínima, controle de degelo, restrições de temperatura ou diferentes condições de ensaio exigem expansão do modelo.

---

# 9 ARQUITETURA DO SOFTWARE

## 9.1 Camadas

A aplicação é composta por uma camada de páginas, uma camada de componentes térmicos, uma camada de bibliotecas de cálculo e uma camada de persistência. React administra estado e interface; Vite fornece desenvolvimento e compilação; o navegador armazena os dados locais.

```text
Usuário
  ↓
Páginas: Projetos / CargaTermica / Simulacao
  ↓
Componentes: ambiente, BIN, equipamentos, performance e relatório final
  ↓
Bibliotecas: clima.js / ThermalCalculations / solAir / iso16358
  ↓
Dados: PVGIS + MaterialsData + localStorage
```

## 9.2 Fluxo principal

```text
Localização → Importar PVGIS → Selecionar superfícies →
Definir geometria/materiais/ocupação → Calcular hora ou ano →
Gerar BIN → Selecionar equipamento → Definir CD e participação da carga →
Calcular ISO → Exibir CSPF/CSEC/CSTL → Relatório final → Salvar projeto local
```

## 9.3 Inicialização no Windows

O arquivo `INICIAR-THERMOCALC.bat` localiza o diretório do projeto, verifica Node.js e npm, instala dependências se necessário e inicia o Vite. O projeto deve ser extraído em pasta com permissão de escrita, evitando `C:\Program Files`.

## 9.4 Higiene e organização do código

Foi realizada uma auditoria estática do grafo de imports a partir de `main.jsx`, `App.jsx`, `pages.config.js` e das páginas registradas. Componentes térmicos antigos que duplicavam a seleção atual ou eram apenas stubs sem implementação foram removidos, assim como componentes UI genéricos sem importadores na aplicação atual. Foram preservados os módulos de autenticação/OAuth por compatibilidade com a infraestrutura herdada e os módulos de cálculo, clima, materiais, equipamentos, persistência e relatórios.

A regra de limpeza foi conservadora: um arquivo só foi removido quando não possuía importador estático, não era rota registrada e não representava uma fonte de dados ou mecanismo de compatibilidade necessário. Dependências npm não foram retiradas automaticamente, porque algumas pertencem ao conjunto herdado do Base44 e sua remoção exigiria uma auditoria de empacotamento separada.

---

# 10 TESTES E VERIFICAÇÕES

As verificações existentes incluem:

- proxy Vite apontando para PVGIS;
- uso do TMY pelo endpoint `/tmy`;
- séries orientadas pelo endpoint `/seriescalc`;
- ausência de fallback climático sintético no cálculo anual e BIN principal;
- decomposição sensível/latente/total da ventilação;
- uso da função atualizada de temperatura sol-ar;
- conversões Norte, Leste, Sudoeste e outras orientações para PVGIS;
- soma de `Gb(i) + Gd(i) + Gr(i)`;
- cálculo direto de CSPF, CSEC, CSTL e PROPEE;
- alteração do consumo quando o percentual de carga atribuído ao equipamento muda;
- preservação do CD e da participação de carga ao salvar e carregar uma performance;
- distinção entre parede com feixe direto e parede com radiação difusa;
- controle individual de incidência solar direta para cada parede, com compatibilidade para projetos antigos;
- compilação condicional de tabelas e gráficos na aba Relatório Final.

O resultado dessas verificações é evidência de consistência do código, não certificação dos resultados de um projeto real.

---

# 11 LIMITAÇÕES E RECOMENDAÇÕES

## 11.1 Limitações atuais

A capacidade térmica dos materiais ainda não participa de uma solução transiente. O cálculo de piso é simplificado. O modelo de pessoas utiliza constantes fixas de trabalho leve. A psicrometria é aproximada. A radiação difusa de paredes sombreadas é uma aproximação quando o TMY não fornece componentes suficientes. A sombra e a obstrução geométrica não são resolvidas por modelo 3D. O fallback de orientação é aproximado quando não há série `seriescalc`. A persistência local não oferece sincronização multiusuário ou backup automático.

## 11.2 Evoluções recomendadas

As próximas evoluções técnicas recomendadas são: adicionar formulário explícito de cidade, estado e país com geocodificação; criar tabelas editáveis de `U`, absortância, SHGC e capacidade térmica; incluir validação de composição de paredes; implementar armazenamento térmico dinâmico ou RTS; adicionar sombreamento geométrico; permitir exportação/importação completa de projetos em JSON; e criar uma camada de testes com casos de referência publicados.

Para uso profissional, recomenda-se comparar resultados com software validado, dados de fabricante e documentação normativa aplicável antes de especificar equipamentos.

---

# 12 CONCLUSÃO

O ThermoCalc atual é uma ferramenta de estudo e pré-dimensionamento que combina uma estimativa horária de carga térmica, dados climáticos orientados pelo PVGIS, BIN Hours e um motor de performance sazonal ISO 16358-1:2013. A integração das novas abas de equipamentos e performance sazonal foi separada em módulos próprios, o que facilita testes e futuras substituições.

A arquitetura local elimina a dependência operacional do Base44 para projetos, modelos de equipamentos e cálculos. A independência, contudo, significa persistência no navegador: o usuário deve realizar exportação ou backup quando precisar transportar os dados para outro computador.

O resultado deve ser usado com transparência sobre as hipóteses. O programa calcula uma aproximação técnica rastreável; não substitui a verificação normativa, o levantamento de campo, os catálogos dos fabricantes ou a responsabilidade técnica de um projeto de climatização.

---

# APÊNDICE A — MATRIZ DE RASTREABILIDADE

| Requisito | Implementação | Evidência |
|---|---|---|
| PVGIS com orientação | `clima.js` + proxy `/api/pvgis` | `seriescalc`, `radiation_by_orientation` |
| BIN com TMY | `BinHoursCalculator.jsx` | horas e temperatura dos dados climáticos |
| Cadastro local | `SelecaoEquipamento.jsx` | `localStorage` |
| Rotação fixa/variável | `equipamentos.js` + `iso16358.js` | curvas plena/parcial |
| Performance sazonal | `ISO16358Calculator.jsx` + `iso16358.js` | CSPF, CSEC, CSTL, CD e participação de carga |
| Relatório final | `RelatorioFinalSimulacao.jsx` | indicadores, tabelas, gráficos e impressão |
| Adaptação PROPEE | `adaptacaoPROPEE()` | FU e potência média |
| Projetos | `localData.js` + `Projetos.jsx` | chave `thermocalc.local.projects.v1` |
| Windows | `INICIAR-THERMOCALC.bat` | execução por duplo clique |

# APÊNDICE B — NOTA SOBRE VALIDAÇÃO

Este relatório foi escrito a partir da inspeção do código local e dos scripts de verificação disponíveis em dezembro de 2026. A precisão numérica de um caso real depende da qualidade das entradas, da estação meteorológica, das propriedades construtivas, do perfil de ocupação, da seleção do equipamento e da rastreabilidade dos dados do fabricante.
