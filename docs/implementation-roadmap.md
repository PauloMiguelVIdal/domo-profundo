# Domo Profundo — Plano Mestre de Implementação

**Documento:** `docs/implementation-roadmap.md`  
**Projeto:** Domo Profundo  
**Branch de integração:** `migration/architecture`  
**Status:** Planejamento estratégico  
**Objetivo:** Orientar a evolução arquitetural, funcional e visual do projeto.

---

# 1. Visão geral do projeto

## 1.1. Objetivo

O objetivo deste planejamento é orientar a transformação do Domo Profundo em um jogo de gestão empresarial com arquitetura sustentável, regras de negócio confiáveis, interfaces modulares e uma experiência visual coesa.

Não queremos apenas modernizar componentes ou reorganizar algumas telas.

Queremos evoluir a experiência completa do jogo, preservando sua profundidade de simulação e construindo uma arquitetura capaz de sustentar novas funcionalidades.

A transformação deverá acontecer de maneira incremental, com validação das funcionalidades existentes antes de substituições estruturais.

## 1.2. Visão do produto final

A experiência desejada deverá ter como protagonista o mapa 3D.

O jogador deverá conseguir visualizar seu empreendimento, acompanhar o desenvolvimento da cidade e acessar os diferentes sistemas de gerenciamento sem precisar manter várias interfaces permanentes ocupando a tela.

A organização pretendida é:

- **Mapa 3D:** ambiente principal e centro da experiência.
- **Top Bar:** informações macroeconômicas e controles essenciais da simulação.
- **Dock inferior:** principal mecanismo de acesso aos módulos de gerenciamento.
- **Interfaces modulares:** espaços especializados para executar ações específicas.
- **Painéis contextuais:** informações relacionadas ao edifício, setor ou elemento selecionado.

O mapa deverá deixar de ser apenas um elemento visual e assumir um papel efetivo na navegação e interação com o jogo.

## 1.3. Princípios fundamentais

Toda implementação deverá respeitar estes princípios:

1. Preservar as regras de negócio existentes, salvo quando houver uma decisão explícita de alteração.
2. Separar a lógica da simulação da apresentação visual.
3. Evitar que componentes de interface sejam responsáveis por efeitos econômicos ou progressão do jogo.
4. Manter consistência entre os modos online e offline.
5. Evitar duplicação de fontes da verdade.
6. Garantir que as interfaces utilizem dados reais e atualizados.
7. Priorizar clareza, hierarquia visual e facilidade de navegação.
8. Evitar refatorações abrangentes sem testes e critérios de aceitação.
9. Trabalhar incrementalmente, com uma unidade funcional por vez.
10. Não remover funcionalidades sem verificar suas dependências e efeitos indiretos.

---

# 2. Documentos de referência

Os agentes deverão consultar estes documentos antes de iniciar qualquer atividade relevante.

| Documento | Responsabilidade |
|---|---|
| `docs/audit-ui-ux-flows.md` | Diagnóstico da arquitetura, fluxos, dependências e problemas existentes. |
| `docs/design/DESIGN_SYSTEM.md` | Diretrizes visuais, identidade e padrões de interface. |
| `docs/implementation-roadmap.md` | Visão estratégica, fases, prioridades e critérios de execução. |

A auditoria representa o diagnóstico do estado encontrado durante a investigação estática. Ela não deve ser interpretada como comprovação de comportamento em runtime.

Sempre que uma implementação contradisser um achado da auditoria, o agente deverá verificar o código e registrar a evidência atualizada.

---

# 3. Arquitetura e estrutura pretendidas

O projeto está sendo organizado como um monorepo.

Estrutura de referência:

```text
domo-profundo/
├── apps/
│   ├── web/
│   └── api/
├── packages/
│   ├── contracts/
│   └── game-engine/
├── prisma/
├── docs/
│   ├── audit-ui-ux-flows.md
│   ├── implementation-roadmap.md
│   └── design/
│       └── DESIGN_SYSTEM.md
└── ...
```

Essa estrutura representa a organização pretendida, não uma autorização para reorganizar diretórios indiscriminadamente.

## 3.1. Responsabilidades arquiteturais

### `apps/web`

Responsável pela experiência do jogador:

- Interface React.
- Navegação e composição das telas.
- Mapa 3D.
- Componentes visuais.
- Interações.
- Apresentação dos dados.
- Comunicação com a API.
- Estado de interface.

### `apps/api`

Responsável pelas operações de backend:

- Rotas e endpoints.
- Autenticação e autorização.
- Persistência.
- Regras de acesso aos dados.
- Operações relacionadas à partida.
- Integração com o banco de dados.

### `packages/game-engine`

Responsável pelas regras centrais da simulação:

- Economia.
- Produção.
- Mercado.
- Progressão.
- Regras de compra e venda.
- Cálculos financeiros.
- Regras de vitória e derrota.
- Processamento dos ciclos do jogo.

O motor não deverá depender diretamente de componentes React ou de elementos visuais.

### `packages/contracts`

Responsável pelos contratos compartilhados:

- Tipos.
- DTOs.
- Schemas de validação.
- Estruturas de entrada e saída.
- Contratos entre frontend e backend.

### `prisma`

Responsável pela estrutura de persistência e evolução do banco de dados.

As decisões sobre quais regras pertencem ao motor, API ou camada de apresentação deverão ser documentadas quando houver impacto arquitetural relevante.

---

# 4. Prioridades de implementação

As prioridades representam a importância e a urgência das atividades.

| Prioridade | Significado |
|---|---|
| P0 | Bloqueador: compromete regras, integridade, arquitetura ou continuidade do jogo. |
| P1 | Importante: necessário para a experiência pretendida ou para a evolução segura. |
| P2 | Evolução: melhorias complementares, refinamento e limpeza. |

## 4.1. Backlog inicial

### P0 — Integridade e arquitetura

- Desacoplar a simulação dos componentes visuais.
- Garantir a progressão correta dos dias.
- Preservar os efeitos econômicos nos modos online e offline.
- Corrigir o fluxo de Game Over e reinicialização.
- Corrigir a hidratação de dados financeiros.
- Centralizar regras de progressão e campanhas.
- Corrigir cálculos financeiros comprovadamente incorretos.
- Corrigir falhas críticas nas cadeias produtivas.
- Garantir integridade dos dados e persistência.
- Corrigir dependências que possam interromper o funcionamento do jogo.

### P1 — Experiência e modularização

- Reconstruir o shell principal.
- Transformar o mapa 3D no centro da navegação.
- Reorganizar Top Bar e Dock.
- Modularizar as interfaces de gerenciamento.
- Corrigir navegação contextual dos edifícios.
- Melhorar a experiência de compra.
- Reformular carteira e bancos.
- Reorganizar o Mercado Global.
- Transformar o assistente em um sistema de diagnóstico confiável.

### P2 — Refinamento e evolução

- Melhorar animações e feedbacks.
- Padronizar microinterações.
- Revisar hierarquia tipográfica e espaçamentos.
- Remover código comprovadamente obsoleto.
- Melhorar acessibilidade e responsividade.
- Evoluir o assistente para integração com LLM, se aprovado.
- Refinar indicadores, gráficos e visualizações.

---

# 5. Fase 0 — Decisões de produto

**Objetivo:** resolver decisões que afetam diretamente a arquitetura e a experiência antes de iniciar as implementações dependentes delas.

As decisões abaixo não devem ser tomadas unilateralmente pelos agentes.

## 5.1. Cartões e cashback

A auditoria identificou estruturas de cartões e cashback simuladas, sem integração funcional correspondente.

Alternativas:

- Remover a funcionalidade da experiência inicial.
- Manter a funcionalidade apenas se houver um escopo real e implementável para ela.

Direção inicial: não apresentar funcionalidades simuladas como se estivessem operacionais.

## 5.2. Ofertas e licenças globais

Avaliar as ofertas de propriedades e licenças globais que dependem de funcionalidades ainda não implementadas ou não conectadas ao backend.

Direção inicial:

- Não expor ações que não possam ser concluídas.
- Manter a possibilidade de reintrodução quando houver suporte funcional.

## 5.3. Campanhas e progressão

A auditoria identificou divergências entre condições de abertura de campanhas, incluindo os dias 270 e 400.

É necessário:

- Definir o dia correto de desbloqueio.
- Centralizar a regra.
- Eliminar condições divergentes.
- Validar os efeitos sobre progressão e vitória.

A decisão final deverá ser aprovada pelo responsável pelo produto.

## 5.4. Cadeias produtivas

É necessário definir o comportamento desejado para as cadeias produtivas na primeira versão.

Alternativas:

**A. Planejador manual**

O jogador organiza etapas, conexões e operações, mas a execução permanece sob controle manual ou por ações explícitas.

**B. Sistema automatizado**

As cadeias passam a executar operações de produção de acordo com regras, disponibilidade de recursos e ciclos da simulação.

Essa decisão afeta:

- Arquitetura do motor.
- Persistência.
- Executor de pipelines.
- Interface React Flow.
- Armazenamento.
- Consumo de recursos.
- Experiência do jogador.

Não implementar uma das alternativas sem aprovação.

## 5.5. Assistente

Na auditoria, foi identificado que o assistente atual funciona por heurísticas, sem integração com LLM.

Direção inicial:

Construir primeiro um sistema de diagnóstico confiável, com métricas explicáveis, alertas e recomendações baseadas nos dados reais do motor.

Uma integração com LLM poderá ser considerada posteriormente.

O assistente não deverá apresentar informações incorretas ou recomendações baseadas em métricas inconsistentes.

## 5.6. Armazenamento e manutenção

Definir como será calculada a manutenção de armazéns durante os ciclos da simulação.

A regra deverá ser consistente com o modelo econômico e com o comportamento esperado do jogo.

## 5.7. Entrega da fase

Criar:

`docs/product-decisions.md`

O documento deverá registrar:

- Decisão.
- Alternativas consideradas.
- Escolha aprovada.
- Justificativa.
- Impactos arquiteturais.
- Funcionalidades afetadas.

**Critério de conclusão:** decisões que bloqueiam a arquitetura das fases seguintes deverão estar aprovadas ou explicitamente classificadas como pendentes, com suas dependências isoladas.

---

# 6. Fase 1A — Baseline e proteção do projeto

**Objetivo:** estabelecer uma referência técnica confiável antes de modificar funcionalidades.

Não iniciar grandes refatorações sem conhecer o estado real do projeto.

## 6.1. Atividades

1. Verificar a estrutura atual do monorepo.
2. Verificar os scripts disponíveis.
3. Executar build do frontend e backend, quando aplicável.
4. Verificar erros de TypeScript.
5. Verificar testes existentes.
6. Identificar funcionalidades sem cobertura.
7. Identificar dependências entre frontend, API e motor.
8. Verificar o funcionamento dos modos online e offline.
9. Registrar problemas preexistentes.
10. Estabelecer uma referência de comportamento para os fluxos principais.

## 6.2. Testes prioritários

Priorizar testes para:

- Progressão de dias.
- Economia.
- Compra e venda.
- Persistência.
- Produção.
- Estoque.
- Carteira.
- Mercado.
- Game Over.
- Reinicialização.
- Sincronização online.

Os testes deverão proteger regras de negócio, não simplesmente reproduzir a implementação atual.

## 6.3. Entrega

Criar:

`docs/implementation-baseline.md`

O documento deverá apresentar:

- Estado inicial do projeto.
- Resultados de build.
- Erros conhecidos.
- Testes existentes.
- Testes necessários.
- Fluxos validados.
- Limitações da validação.

**Critério de conclusão:** conhecer os principais riscos e possuir uma referência técnica que permita identificar regressões.

---

# 7. Fase 1B — Desacoplamento da simulação

**Prioridade:** P0.

**Objetivo:** garantir que o funcionamento do jogo não dependa da montagem ou permanência de componentes visuais.

## 7.1. Problema identificado

A auditoria identificou acoplamentos entre a Top Bar e componentes responsáveis por efeitos da simulação.

Entre os exemplos encontrados estão:

- `NextDay`
- `PayTexes`
- `TaxesYear`
- `EconomyGlobal`
- `Converter`
- `Events`
- `Offers`

A desmontagem de componentes aparentemente visuais pode interromper efeitos econômicos ou progressão do jogo.

## 7.2. Direção arquitetural

A progressão e os efeitos da simulação deverão possuir um fluxo centralizado e independente da apresentação.

O ciclo deverá contemplar:

1. Solicitação de avanço.
2. Validação das condições.
3. Execução dos efeitos econômicos.
4. Atualização dos estados necessários.
5. Persistência ou sincronização.
6. Atualização das interfaces.

A lógica central deverá ser executável sem depender de uma Top Bar montada.

## 7.3. Restrições

- Não duplicar o processamento de um ciclo.
- Não executar efeitos econômicos duas vezes.
- Preservar a compatibilidade online/offline.
- Evitar efeitos colaterais em componentes React.
- Definir claramente quem controla a progressão.
- Não misturar responsabilidades de apresentação e simulação.

## 7.4. Critérios de aceitação

- O jogo avança corretamente sem depender da Top Bar.
- Os efeitos econômicos continuam funcionando.
- O modo offline permanece funcional.
- O modo online permanece funcional.
- Não existem ciclos duplicados.
- O comportamento é protegido por testes.

---

# 8. Fase 1C — Correções funcionais críticas

**Prioridade:** P0.

**Objetivo:** corrigir problemas que comprometem a confiabilidade do jogo antes do redesign.

As correções deverão ser implementadas individualmente ou em pequenos grupos de alterações relacionadas.

## 8.1. Game Over e reinicialização

Problema identificado:

O botão de reinicialização em `notificação.jsx` aparentemente fecha o modal sem reiniciar corretamente o estado de Game Over.

Atividades:

- Investigar o fluxo completo.
- Identificar todos os estados relacionados ao fim da partida.
- Implementar uma reinicialização consistente.
- Definir quais dados devem ser preservados ou descartados.
- Evitar resíduos de partidas anteriores.

Critério: uma nova partida começa em estado válido, sem dados residuais indevidos.

## 8.2. Hidratação financeira

Problema identificado:

O campo `faturamentoMensal` não é hidratado corretamente no caminho online, segundo a auditoria.

Atividades:

- Verificar o fluxo de dados.
- Conferir o `stateAdapter.ts`.
- Verificar a origem dos valores no backend.
- Conferir o estado consumido pelas interfaces.
- Validar a consistência entre online e offline.

Critério: as interfaces apresentam valores reais, consistentes e atualizados.

## 8.3. Centralização da progressão e campanhas

Problema identificado:

Existem condições divergentes para abertura de campanhas e progressão.

Atividades:

- Centralizar as regras.
- Remover duplicações.
- Garantir consistência entre interfaces e motor.
- Validar os efeitos sobre a progressão.

Critério: todas as partes do sistema consultam a mesma regra.

## 8.4. Cálculos financeiros

Investigar e corrigir os problemas identificados na auditoria:

- `calcFin()`.
- `pressaoEstoque`.
- Dupla contagem de `sangramento`.
- `calcROI`.
- `totaisFinanceiros`.
- `snapshotDados`.

Não corrigir apenas os resultados visuais.

A lógica deverá possuir testes com entradas conhecidas e resultados esperados.

Critério: os cálculos respeitam as unidades, períodos e regras econômicas estabelecidas.

## 8.5. Modais e hotkeys

Problemas identificados:

- Modais confinados por contextos de `transform`.
- Atalhos de teclado disparados indevidamente em campos de entrada.
- Controle incompleto de modais ativos.

Atividades:

- Definir uma estratégia consistente para portais.
- Revisar os contextos de empilhamento.
- Centralizar ou padronizar o controle de modais.
- Corrigir a configuração dos hotkeys.
- Garantir que inputs e textareas não recebam atalhos globais indevidos.

Critério: modais aparecem corretamente e atalhos funcionam apenas nos contextos esperados.

## 8.6. Interações do mapa 3D

Problema identificado:

Os deep-links entre edifícios e Dashboard não controlam corretamente a abertura de painéis e o modo de contemplação.

Atividades:

- Corrigir a interação contextual.
- Garantir que o clique no edifício abra o módulo correto.
- Controlar a saída do modo de contemplação.
- Preservar a seleção do edifício.
- Evitar estados de navegação inconsistentes.

Também corrigir o feedback espacial relacionado à leitura de `formula.inputs` versus `formula.input`, após confirmação no catálogo atual.

Critério: as interações do mapa abrem os painéis corretos e apresentam informações coerentes.

---

# 9. Fase 2 — Reconstrução do shell principal

**Prioridade:** P1.

**Objetivo:** transformar o mapa 3D no centro da experiência.

Esta fase estabelece a estrutura visual e de navegação que sustentará os módulos posteriores.

## 9.1. Estrutura desejada

A composição principal deverá ter três elementos:

1. Top Bar.
2. Mapa 3D.
3. Dock inferior.

Os módulos especializados serão apresentados de maneira contextual, sem exigir a presença permanente de grandes barras laterais.

## 9.2. Top Bar

A Top Bar deverá concentrar informações essenciais para o acompanhamento da partida.

Elementos inicialmente considerados:

- Saldo disponível.
- Dia atual.
- Velocidade ou controle da simulação.
- Indicadores de eventos.
- Alertas importantes.
- Informações financeiras resumidas.
- Indicadores de armazenamento, quando relevantes.

Não transformar a Top Bar em um dashboard completo.

A prioridade é oferecer leitura rápida do estado da empresa.

Informações detalhadas deverão estar disponíveis nos módulos especializados ou por interação contextual.

## 9.3. Mapa 3D

O mapa deverá ocupar a maior área visual disponível.

Diretrizes:

- Reduzir elementos permanentes que disputem atenção.
- Melhorar a leitura dos edifícios.
- Garantir interação contextual.
- Apresentar feedback visual de estados importantes.
- Facilitar identificação de edifícios com problemas.
- Preservar as funcionalidades existentes do ambiente 3D.

O mapa deve ser tratado como parte central da experiência de jogo, não como plano de fundo decorativo.

## 9.4. Dock inferior

O Dock deverá oferecer acesso aos principais sistemas.

A organização inicial proposta é:

| Módulo | Responsabilidade |
|---|---|
| Compra | Aquisição de terrenos, edifícios e licenças. |
| Cadeias | Organização da produção e conexões produtivas. |
| Carteira | Patrimônio, finanças e bancos. |
| Mercado | Negociação e operações comerciais. |
| Diagnóstico | Análise da empresa e recomendações. |

Os módulos poderão abrir painéis, janelas ou interfaces amplas conforme a complexidade de cada atividade.

## 9.5. Critérios de aceitação

- O mapa é o protagonista visual.
- A Top Bar apresenta apenas informações essenciais.
- O Dock oferece acesso consistente aos módulos.
- Os painéis não bloqueiam desnecessariamente o mapa.
- A navegação contextual funciona.
- Não há regressão nos fluxos existentes.
- A experiência é validada em diferentes resoluções.

---

# 10. Fase 3 — Redesign modular das interfaces

**Prioridade:** P1.

**Objetivo:** reformular os módulos de gerenciamento individualmente, mantendo consistência visual e funcional.

Cada módulo deverá ter uma responsabilidade principal e evitar duplicar informações que já estejam disponíveis na Top Bar.

A implementação será sequencial. Não iniciar todos os módulos simultaneamente.

## 10.1. Compra — Acquire

**Objetivo:** permitir que o jogador encontre oportunidades e adquira novos ativos de maneira clara.

### Organização proposta

**Área esquerda:**

- Tipos de terrenos e propriedades.
- Categorias de aquisição.
- Resumo contextual de recursos.

**Área central:**

- Setores econômicos.
- Catálogo de edifícios.
- Licenças disponíveis.
- Cards de aquisição.

**Área direita:**

- Inspector do item selecionado.
- Informações financeiras.
- Requisitos.
- Recomendações.
- Ações de compra e combinação.

### Diretrizes

- Eliminar informações redundantes.
- Não apresentar ações indisponíveis.
- Exibir requisitos de maneira explícita.
- Destacar o item selecionado.
- Garantir feedback após a compra.
- Evitar que o jogador precise abrir vários modais para compreender uma aquisição.

### Critério de aceitação

O jogador consegue encontrar, avaliar e adquirir um ativo com informações completas e sem fluxos contraditórios.

## 10.2. Carteira e Bancos — Manage

**Objetivo:** oferecer uma visão confiável do patrimônio e das operações financeiras.

### Organização proposta

**Área esquerda:**

- Cartões funcionais, caso aprovados.
- Empréstimos.
- Recursos financeiros.
- Informações empresariais relevantes.

**Área central:**

- Indicadores financeiros.
- Patrimônio.
- Receita.
- Despesas.
- Lucro.
- Filtros por setor.
- Ativos e propriedades.

**Área direita:**

- Inspector do ativo selecionado.
- Informações detalhadas.
- Upgrade.
- Venda.
- Simulações financeiras.

### Diretrizes

- Utilizar dados reais.
- Eliminar valores simulados sem identificação.
- Corrigir cálculos de ROI.
- Integrar as informações do ledger do backend.
- Diferenciar receita, despesas, lucro e patrimônio.
- Evitar duplicação de métricas da Top Bar.

### Critério de aceitação

Os dados financeiros apresentados correspondem às regras do motor e às informações persistidas.

## 10.3. Mercado Global — Trade

**Objetivo:** transformar o Mercado Global em um ambiente claro de negociação.

### Organização proposta

Preservar os recursos úteis já existentes:

- Transações.
- Inventário.
- Produção ativa.
- Contratos.
- Oportunidades.
- Negociações.
- Simulador.

A interface deverá aproveitar melhor o espaço disponível após a reorganização do shell.

### Diretrizes

- Integrar os dados reais da API.
- Utilizar os endpoints disponíveis para preços.
- Apresentar claramente operações em andamento.
- Exibir ordens em trânsito.
- Facilitar a comparação entre oportunidades.
- Tornar a ação de negociação explícita.

### Critério de aceitação

O jogador consegue compreender oportunidades, executar operações e acompanhar seus resultados.

## 10.4. Assistente — Diagnose

**Objetivo:** oferecer informações úteis sobre a saúde da empresa.

Na primeira versão, o foco será um assistente de diagnóstico baseado em dados reais.

### Funcionalidades pretendidas

- Indicadores de saúde financeira.
- Alertas de problemas produtivos.
- Identificação de falta de recursos.
- Análise de estoque.
- Identificação de ativos improdutivos.
- Recomendações de ações.
- Atalhos para os módulos relacionados.

### Diretrizes

- Não apresentar análises sem fundamento.
- Não utilizar cálculos incorretos.
- Explicar a origem dos indicadores.
- Diferenciar fatos de recomendações.
- Evitar sugestões que contradigam as regras do jogo.

A integração com LLM será considerada posteriormente, mediante decisão de produto e definição de responsabilidades.

### Critério de aceitação

As recomendações são explicáveis, reproduzíveis e baseadas em informações reais.

## 10.5. Cadeias Produtivas — Connect

**Objetivo:** permitir que o jogador organize e compreenda os processos produtivos da empresa.

### Organização proposta

- Canvas amplo.
- Visualização das etapas.
- Conexões entre processos.
- Recursos de entrada e saída.
- Informações de produção.
- Armazenamento.
- Indicadores de disponibilidade.

### Diretrizes

A experiência visual deverá respeitar a decisão de produto sobre o comportamento das cadeias:

- Planejador manual; ou
- Sistema de execução automatizada.

Não construir uma interface que prometa automação quando o motor não oferece esse comportamento.

### Pontos técnicos identificados

- Carregamento inicial de pipelines.
- Execução online.
- Tratamento das arestas do React Flow.
- `EtapaArbitragem`.
- `calcularStorageGlobal`.
- Integração com o motor.
- Persistência das configurações.

### Critério de aceitação

O jogador consegue organizar as cadeias de acordo com as regras efetivamente implementadas, com estado consistente entre interface, motor e persistência.

---

# 11. Fase 4 — Limpeza e refinamento

**Prioridade:** P2.

**Objetivo:** remover complexidade desnecessária após a estabilização das novas interfaces.

## 11.1. Limpeza arquitetural

Investigar componentes e arquivos candidatos à remoção, incluindo:

- `PatrimonioInterface`.
- `CarteiraLocalizador`.
- `Office`.
- `StorageInterface`.
- `LicenseNec`.

Esses nomes são candidatos identificados durante a investigação, não uma lista de arquivos autorizados para exclusão.

Antes de remover qualquer elemento:

1. Verificar importações diretas.
2. Verificar dependências indiretas.
3. Verificar efeitos colaterais.
4. Verificar montagem condicional.
5. Verificar integração com o modo online.
6. Verificar integração com o modo offline.
7. Executar testes e build.

## 11.2. Refinamento visual

- Padronizar z-index.
- Eliminar IDs duplicados.
- Padronizar tooltips.
- Revisar estados de hover e foco.
- Melhorar transições.
- Corrigir inconsistências tipográficas.
- Melhorar responsividade.
- Garantir consistência entre modais e painéis.

## 11.3. Critério de aceitação

O sistema apresenta menor complexidade desnecessária, sem perda de funcionalidades e com consistência visual.

---

# 12. Estratégia de execução com agentes

Os agentes deverão trabalhar com responsabilidades bem delimitadas.

## 12.1. Orquestrador

Responsável por:

- Acompanhar o Plano Mestre.
- Controlar dependências.
- Distribuir tarefas.
- Consolidar resultados.
- Identificar conflitos.
- Evitar implementações paralelas incompatíveis.

## 12.2. Arquiteto

Responsável por:

- Avaliar decisões estruturais.
- Definir contratos.
- Revisar separação de responsabilidades.
- Identificar riscos de acoplamento.
- Documentar decisões arquiteturais.

## 12.3. Implementador

Responsável por:

- Executar tarefas autorizadas.
- Respeitar os contratos existentes.
- Implementar mudanças incrementais.
- Criar ou atualizar testes.
- Documentar alterações relevantes.

## 12.4. QA e auditor

Responsável por:

- Verificar critérios de aceitação.
- Executar testes.
- Identificar regressões.
- Revisar consistência dos dados.
- Validar fluxos online e offline.
- Verificar alterações em relação à tarefa autorizada.

## 12.5. UI/UX

Responsável por:

- Propor estruturas visuais.
- Revisar hierarquia.
- Avaliar fluxos de navegação.
- Aplicar o Design System.
- Garantir consistência entre módulos.
- Validar estados de interação.

A seleção dos modelos deverá considerar a complexidade da tarefa. Não é necessário utilizar o modelo mais avançado em todas as atividades.

---

# 13. Protocolo obrigatório para cada tarefa

Nenhuma fase deverá ser implementada como um único bloco de alterações.

Cada tarefa deverá seguir o seguinte processo:

## Etapa 1 — Contextualização

O agente deverá consultar:

- Este roadmap.
- A auditoria.
- O Design System, quando aplicável.
- Os arquivos diretamente relacionados à tarefa.

## Etapa 2 — Planejamento

Antes de implementar, deverá apresentar:

- Objetivo.
- Escopo.
- Arquivos envolvidos.
- Dependências.
- Riscos.
- Comportamento esperado.
- Testes necessários.
- Critérios de aceitação.

## Etapa 3 — Autorização

A implementação só deverá começar após aprovação explícita.

## Etapa 4 — Implementação

- Trabalhar apenas no escopo autorizado.
- Evitar refatorações não relacionadas.
- Não modificar contratos sem justificativa.
- Não eliminar funcionalidades sem aprovação.
- Atualizar testes quando necessário.

## Etapa 5 — Validação

Executar os testes aplicáveis:

- Build.
- TypeScript.
- Testes unitários.
- Testes de integração.
- Testes de fluxo.
- Verificação de comportamento online/offline.

## Etapa 6 — Relatório

Apresentar:

- Arquivos modificados.
- Alterações realizadas.
- Justificativa técnica.
- Testes executados.
- Resultados.
- Problemas encontrados.
- Pendências.
- Riscos residuais.

## Etapa 7 — Aprovação

A tarefa só será considerada concluída após validação dos critérios de aceitação.

---

# 14. Estratégia Git e proteção do projeto

A branch `main` deverá permanecer protegida durante a transformação.

A branch `migration/architecture` será utilizada como branch de integração das mudanças arquiteturais.

Sempre que uma tarefa justificar isolamento, utilizar branches específicas.

Exemplo:

```text
main
└── migration/architecture
    ├── feature/simulation-decoupling
    ├── fix/game-over-reset
    ├── feature/new-game-shell
    ├── feature/purchase-interface
    └── feature/wallet-interface
```

As branches de funcionalidade deverão ser integradas à branch de migração após validação.

Não realizar force push sem análise explícita do histórico e autorização.

Não integrar alterações não validadas à `main`.

---

# 15. Estrutura de documentação pretendida

Ao longo da implementação, manter a documentação organizada.

```text
docs/
├── audit-ui-ux-flows.md
├── implementation-roadmap.md
├── implementation-baseline.md
├── product-decisions.md
├── architecture/
│   ├── ADR/
│   └── ...
├── design/
│   └── DESIGN_SYSTEM.md
└── implementation/
    ├── phase-1/
    ├── phase-2/
    └── ...
```

Não criar documentos redundantes sem necessidade.

Cada documento deverá ter uma responsabilidade clara.

Decisões arquiteturais relevantes deverão ser registradas em ADRs.

---

# 16. Dependências gerais entre as fases

A sequência recomendada é:

```text
FASE 0
Decisões de produto
       |
       v
FASE 1A
Baseline e testes
       |
       v
FASE 1B
Desacoplamento da simulação
       |
       v
FASE 1C
Correções funcionais críticas
       |
       v
FASE 2
Novo shell principal
       |
       v
FASE 3
Redesign modular
       |
       v
FASE 4
Limpeza e refinamento
```

Essa sequência representa o caminho principal.

Algumas atividades poderão ocorrer em paralelo quando forem independentes, mas somente após análise de dependências e definição de escopo.

A reorganização visual não deverá antecipar mudanças arquiteturais ainda não validadas.

---

# 17. Critérios globais de sucesso

A transformação será considerada bem-sucedida quando:

## Arquitetura

- O motor de jogo possuir responsabilidades claras.
- A interface não controlar diretamente a simulação.
- O backend e frontend compartilharem contratos consistentes.
- A persistência não apresentar divergências relevantes.
- As regras de negócio estiverem centralizadas.

## Funcionalidade

- A progressão funcionar corretamente.
- Os ciclos econômicos serem confiáveis.
- Compra e venda funcionarem.
- Produção respeitar as regras definidas.
- Carteira apresentar dados reais.
- Mercado operar corretamente.
- Game Over e reinicialização funcionarem.
- Online e offline apresentarem comportamento consistente.

## Experiência

- O mapa 3D for o centro da experiência.
- Top Bar e Dock tiverem responsabilidades claras.
- Os módulos forem especializados.
- A navegação contextual funcionar.
- O jogador compreender facilmente o estado da empresa.
- As interfaces respeitarem o Design System.

## Qualidade

- Build e TypeScript estiverem validados.
- Testes cobrirem regras críticas.
- Regressões forem identificadas.
- Documentação estiver atualizada.
- Alterações forem rastreáveis.

---

# 18. Diretriz final

Este documento representa a visão estratégica de evolução do Domo Profundo.

Ele deverá orientar as decisões técnicas, funcionais e visuais durante toda a transformação.

Entretanto, não é uma autorização para executar todas as fases automaticamente.

O projeto deverá evoluir com:

- Planejamento.
- Investigação.
- Aprovação.
- Implementação incremental.
- Testes.
- Validação.

**O objetivo final é construir um jogo de gestão empresarial no qual o mapa 3D seja o centro da experiência, os módulos ofereçam profundidade de gerenciamento e a arquitetura sustente uma simulação consistente, confiável e expansível.**