# AVIA ProfessorZão 7.0

Assistente Virtual Inteligente de Aprendizagem — biblioteca pedagógica de 4ª geração ampliada, inteligência pedagógica de 7ª geração, avaliação assistida, mapas de conhecimento, trilhas individuais e sincronização por conta.

## Publicação
- Repositório: onsitelimavirtual/AVIA-ProfessorZao
- Branch: portfoliolimavirtual
- Entrada: index.html
- Biblioteca: knowledge-base.js
- Inteligência adaptativa e sincronização: `adaptive-learning-v6.3.js`
- Motor pedagógico de 5ª geração: `pedagogical-intelligence-v5.js`
- Motor pedagógico de 6ª geração: `pedagogical-intelligence-v6.js`
- Motor pedagógico de 7ª geração: `pedagogical-intelligence-v7.js`
- Aceite contratual: `contract-acceptance-v1.js` e `supabase-legal-acceptance-v1.sql`\n- PWA: manifest.webmanifest e sw.js

## Supabase — Lima Redator
- Projeto: xacuawtdrdqjoyxmkykg
- URL: https://xacuawtdrdqjoyxmkykg.supabase.co
- Tabela: public.avia_learning_progress
- Migração SQL: supabase-v6.3.sql
- Acesso do navegador usa somente chave publishable. Não incluir service_role.
- Isolamento de registros por auth.uid() via RLS.

## Observações de QA
- Avaliação de respostas é indicativa e exige revisão humana.
- Progresso local continua disponível offline; sincronização exige sessão autenticada e conexão.
- Google OAuth depende de configuração do provedor e URLs autorizadas no Supabase.
- O domínio publicado precisa corresponder ao escopo do manifest e aos redirect URLs de Auth.


## Documentação comercial e governança
- `TERMOS-DE-USO-COMERCIAL.md` — minuta comercial integrada também à área Governança do portal.
- `POLITICA-DE-PRIVACIDADE.md` — transparência sobre conta, progresso local/nuvem, menores, operadores e direitos.
- `MATRIZ-DE-PRONTIDAO-COMERCIAL-E-LGPD.md` — pendências técnicas, operacionais, jurídicas e premissas de valuation.

**Atenção:** documentos são minutas de trabalho. O fluxo de aceite versionado foi implementado e a tabela/RLS foi aplicada no Supabase Lima Redator. A publicação comercial ainda depende de completar identificação empresarial, mapear fornecedores reais, validar fluxo de menores, testar segurança e obter revisão jurídica.

## Inteligência pedagógica de 6ª geração
- Diagnóstico diferencial heurístico: resposta insuficiente, possível lacuna conceitual/interpretação, possível erro procedimental, compreensão parcial, resultado sem justificativa e evidência consistente.
- Seleção de estratégia: explicação em etapas, modelagem guiada, exemplo resolvido, contraste, explicitação do raciocínio e prática de transferência.
- Verificação de transferência e histórico local por conta.
- Exportação JSON da evolução pedagógica.
- Limitação: regras lexicais e comparação numérica locais; não é LLM, não entende todos os sinônimos e não determina com certeza a causa do erro. Resultados não são notas, diagnósticos clínicos ou avaliação psicométrica.
- Os dados da geração 6 são locais e isolados por identificador de conta no navegador; ainda não há sincronização Supabase própria para esse novo motor.
- QA pendente: execução em navegador real, acessibilidade, dispositivos móveis, troca de contas, offline, validação curricular por educadores e testes com amostras representativas.

## Dossiês técnicos e comerciais — versão 7.0
- `DOSSIÊ-TECNICO-ARQUITETURA-AVIA-7.md` — estrutura do repositório, arquitetura lógica, dados, segurança, evolução e plano de QA.
- `DOSSIÊ-VALUATION-E-PROPOSTA-COMERCIAL-AVIA-7.md` — composição do ativo, métodos de valuation, premissas, proposta comercial e diligência.

### Geração 7
- Perfil local de domínio por conteúdo, priorização explicável, revisão espaçada, modos de estudo, relações sugeridas por similaridade textual e desafio de transferência.
- O grafo de pré-requisitos é heurístico, não uma matriz curricular validada. As pontuações são indicativas, não notas nem probabilidade de aprendizagem.
- O perfil da geração 7 ainda não está integrado à sincronização Supabase; é armazenado localmente por identificador de conta disponível no navegador.
- QA real de navegador, isolamento multiusuário, acessibilidade, validação curricular e testes de produção continuam pendentes.
