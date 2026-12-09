# AVIA ProfessorZão 7.0 — Dossiê técnico e arquitetura

**Documento de engenharia — 08/12/2026**  
**Repositório:** `onsitelimavirtual/AVIA-ProfessorZao`  
**Branch de referência:** `portfoliolimavirtual`  
**Status:** documentação baseada na inspeção dos arquivos versionados. Não equivale a certificação, teste de produção ou auditoria independente.

## 1. Visão executiva

AVIA ProfessorZão é uma aplicação web educacional com biblioteca didática estruturada, interfaces de aprendizagem adaptativa, autenticação, persistência local, sincronização de progresso via Supabase e instalação como PWA. A versão 7.0 adiciona um motor local de recomendação orientado a domínio, revisão espaçada, relações sugeridas entre conteúdos e desafio de transferência.

A arquitetura atual é predominantemente frontend, com scripts JavaScript no navegador. A inteligência pedagógica das gerações 5, 6 e 7 é executada localmente por regras heurísticas. Não há evidência no código inspecionado de um serviço de IA generativa conectado a esses três motores.

## 2. Estrutura do repositório

| Arquivo | Responsabilidade observada |
|---|---|
| `index.html` | Aplicação, navegação, áreas de conteúdo e carregamento dos scripts |
| `knowledge-base.js` | Biblioteca de objetos didáticos: disciplina, título, nível, palavras-chave, conceito, etapas, exemplo, prática, resposta, fonte e código curricular |
| `adaptive-learning-v6.3.js` | Avaliação lexical/numérica, mapas e trilhas, Auth e sincronização do progresso |
| `pedagogical-intelligence-v5.js` | Explicações em camadas, revisão espaçada e trilha local |
| `pedagogical-intelligence-v6.js` | Hipóteses de dificuldade, estratégia didática e verificação de transferência |
| `pedagogical-intelligence-v7.js` | Priorização por domínio, revisão, recomendações explicáveis, grafo textual sugerido e exportação |
| `supabase-v6.3.sql` | Tabela de progresso e políticas RLS |
| `sw.js` | Service worker e cache PWA versionado |
| `manifest.webmanifest` | Metadados de instalação PWA |

A biblioteca deve ser contada e auditada automaticamente antes de qualquer declaração comercial de volume. O registro de origem indica conteúdo autoral estruturado com fonte de referência, não revisão curricular independente.

## 3. Arquitetura lógica

```mermaid
flowchart TD
 A[Usuário / navegador] --> B[index.html — interface]
 B --> C[knowledge-base.js — biblioteca]
 B --> D[adaptive-learning-v6.3.js]
 B --> E[Motor geração 5]
 B --> F[Motor geração 6]
 B --> G[Motor geração 7]
 D --> H[Supabase Auth]
 D --> I[avia_learning_progress]
 I --> J[RLS por auth.uid()]
 E --> K[localStorage por perfil]
 F --> L[localStorage por perfil]
 G --> M[localStorage por perfil]
 A --> N[Service Worker / PWA]
 N --> O[Cache dos arquivos estáticos]
```

### Fluxo de autenticação e sincronização

1. A aplicação inicializa o cliente Supabase usando URL e chave publishable no frontend.
2. O usuário autentica-se por método habilitado no projeto (senha/Google conforme configuração).
3. O script adaptativo identifica o usuário autenticado e separa a chave local por ID de usuário.
4. A sincronização consulta e grava o registro correspondente em `public.avia_learning_progress`.
5. A política RLS limita operações ao `auth.uid()` correspondente.

A chave publishable é própria para uso público com políticas adequadas. **Nunca** colocar `service_role` no frontend, repositório, PWA ou documentação pública.

## 4. Modelo de dados atualmente observado

Tabela: `public.avia_learning_progress`

| Campo | Tipo | Uso |
|---|---|---|
| `user_id` | uuid, PK, FK auth.users | Identidade do titular do progresso |
| `progress` | jsonb | Pacote de progresso do aplicativo |
| `updated_at` | timestamptz | Última atualização |

RLS habilitada. Políticas verificadas no SQL versionado:
- SELECT: `auth.uid() = user_id`
- INSERT: `auth.uid() = user_id`
- UPDATE: `auth.uid() = user_id`

O SQL inspecionado não define uma política DELETE explícita. Confirmar se a exclusão de conta/progresso é tratada por cascata, rotina administrativa ou fluxo adicional. A política da tabela não comprova segurança de outras tabelas, views, funções ou buckets.

## 5. Gerações pedagógicas

### Geração 5
- Correspondência textual e numérica simples.
- Explicação essencial, conceitual e aprofundada.
- Revisão espaçada e trilha local.
- Exportação JSON.

### Geração 6
- Classificação heurística de resposta insuficiente, possível lacuna conceitual/interpretação, possível erro procedimental, compreensão parcial, resultado sem justificativa e evidência consistente.
- Escolha de estratégia didática e desafio de transferência.
- Histórico local.

### Geração 7
- Perfil de domínio por conteúdo, com tentativas, sucesso, erros, sequência e data de revisão.
- Priorização explicável: revisão vencida, conteúdo novo, domínio em desenvolvimento ou reforço.
- Modos equilibrado, reforço e exploração.
- Grafo de pré-requisitos sugerido por similaridade de palavras-chave e disciplina.
- Desafio de transferência e exportação do perfil.
- Separação local por identificador de conta disponível no navegador.

**Limites importantes:** o grafo não é um mapa curricular validado. As pontuações são correspondências textuais heurísticas, não probabilidade de aprendizagem, nota oficial ou prova de domínio. A geração 7 ainda não possui sincronização Supabase própria. O modelo de usuário depende da variável global de conta fornecida pela aplicação; testar o isolamento em sessão real antes de produção.

## 6. Possibilidades de evolução

### Curto prazo — estabilização
- Unificar as três interfaces pedagógicas para evitar duplicidade de painéis e métricas.
- Integrar o perfil v7 ao contrato de sincronização Supabase, com versionamento de schema, migração, resolução de conflitos e RLS.
- Implementar aceite versionado de termos e política.
- Criar rotinas de exportação, exclusão e recuperação de dados.
- Adicionar telemetria mínima, consentida e documentada, sem coletar respostas de crianças por padrão.
- Corrigir e testar acessibilidade, responsividade, offline e navegação por teclado.

### Médio prazo — inteligência validável
- Construir grafo curricular explícito com pré-requisitos revisados por professores.
- Criar rubricas por habilidade, respostas alternativas aceitas e banco de erros conceituais.
- Validar os diagnósticos em amostra rotulada por educadores; medir precisão, revocação, falsos positivos e divergência entre avaliadores.
- Adicionar motor semântico opcional no servidor, com consentimento, minimização, filtros de segurança, custos monitorados e possibilidade de desligamento.
- Painel de educador/responsável com acesso mínimo necessário e controles de privacidade.

### Longo prazo — plataforma institucional
- Multi-instituição/tenant com isolamento comprovado.
- Gestão de turmas, matrículas, planos, licenças e faturamento.
- LMS/LTI/SCORM ou integrações institucionais após análise de requisitos.
- Relatórios de evolução agregados, evitando exposição desnecessária de dados individuais.
- API documentada, observabilidade, backups testados, SLO/SLA e plano de continuidade.

## 7. Segurança, privacidade e operação

Controles identificados: Supabase Auth, RLS na tabela de progresso, chave publishable no cliente, separação local por usuário no script adaptativo e cache PWA.

Itens não comprovados nesta inspeção:
- MFA e proteção contra senhas vazadas;
- auditoria de todas as políticas e objetos Supabase;
- testes de isolamento multiusuário;
- headers/CSP, gestão de dependências e varredura de vulnerabilidades;
- pentest, resposta a incidentes, backup e restauração;
- aceite versionado e gestão de direitos LGPD;
- consentimento e melhor interesse de crianças, quando aplicável;
- retenção, exclusão e transferências internacionais;
- monitoramento, disponibilidade e custo de operação.

A documentação legal existente é minuta de trabalho. Completar identificação do fornecedor, operadores reais, cookies/analytics, pagamentos e revisão jurídica antes da comercialização.

## 8. Plano de QA e critérios de aceite

| Área | Teste necessário | Critério mínimo |
|---|---|---|
| Carregamento | Desktop e mobile, cache limpo e cache antigo | Sem erro JS; scripts carregam na ordem |
| Conta | Login, logout, troca de usuários A/B | Nenhum progresso privado cruza contas |
| Supabase | SELECT/INSERT/UPDATE e usuário não autenticado | RLS bloqueia acesso cruzado e anônimo |
| Offline | Instalar PWA, desconectar e reabrir | Shell e conteúdo estático disponíveis |
| Geração 7 | Resposta correta, parcial, incorreta, curta e alternativa | Resultados coerentes com limites documentados |
| Transferência | Desafio contextual novo | Registro não se confunde com nota oficial |
| Privacidade | Exportar, excluir e encerrar conta | Fluxos funcionais e auditáveis |
| Acessibilidade | Teclado, leitor de tela, contraste, zoom | Sem bloqueios críticos |
| Segurança | Dependências, CSP, secrets, RLS e pentest | Sem vulnerabilidade crítica aberta |
| Pedagogia | Revisão por professores e amostra de estudantes | Rubricas e limites documentados |

Nenhum desses testes deve ser marcado como aprovado sem evidência, ambiente, data, responsável e resultado anexados.

## 9. Ambientes e publicação

Branch de trabalho inspecionada: `portfoliolimavirtual`. Confirmar branch padrão e pipeline real antes de publicar. A atualização do service worker eleva o cache para v7.0 e inclui o novo script no shell. A publicação no GitHub não comprova por si só que a página de produção atualizou nem que o navegador descartou caches antigos.

## 10. Referências internas

- `README.md`
- `knowledge-base.js`
- `adaptive-learning-v6.3.js`
- `pedagogical-intelligence-v5.js`
- `pedagogical-intelligence-v6.js`
- `pedagogical-intelligence-v7.js`
- `supabase-v6.3.sql`
- `sw.js`
- `TERMOS-DE-USO-COMERCIAL.md`
- `POLITICA-DE-PRIVACIDADE.md`
- `MATRIZ-DE-PRONTIDAO-COMERCIAL-E-LGPD.md`


## 11. Aceite contratual versionado — implementação v1.0

O fluxo clickwrap é carregado por `contract-acceptance-v1.js` e utiliza a tabela `public.avia_legal_acceptances`, criada pela migração `supabase-legal-acceptance-v1.sql`.

O fluxo exige:
- autenticação Supabase antes de registrar o aceite;
- checkbox explícito de aceite dos Termos de Uso;
- checkbox separado de ciência da Política de Privacidade;
- declaração de maioridade ou representação legal/autorizada para estudante menor;
- gravação das versões dos dois documentos, instante gerado pelo banco, identificador da conta, método e três declarações booleanas;
- bloqueio visual do acesso até que a versão vigente esteja aceita;
- novo aceite quando qualquer uma das versões documentais mudar.

### Segurança do registro
- RLS habilitada;
- SELECT e INSERT limitados à própria conta por `auth.uid()`;
- sem privilégios UPDATE ou DELETE para `authenticated`;
- sem acesso de leitura para `anon`;
- não são coletados IP ou user-agent pelo registro de aceite.

### Limites e testes pendentes
A declaração de maioridade/responsabilidade é autodeclarada; não verifica identidade, idade, poder familiar ou representação. Não substitui um fluxo de consentimento específico de responsável quando essa for a base legal aplicável ao tratamento de dados de crianças. O aceite foi aplicado no banco e a estrutura/políticas/grants foram consultados, mas o fluxo ainda requer teste E2E no navegador com contas de teste, login Google, troca de contas, nova versão dos documentos, falha de rede e verificação de bloqueio. A revisão jurídica brasileira continua necessária antes da comercialização.

