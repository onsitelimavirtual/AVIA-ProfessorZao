# Biblioteca de Conhecimento Local — AVIA ProfessorZão 2ª geração

## Visão geral

A biblioteca de segunda geração reúne 104 conteúdos em 13 áreas do conhecimento, distribuídos por 13 etapas/níveis sugeridos. É carregada pelo arquivo `knowledge-base.js` e funciona sem chamadas de rede. A interface de consulta está na seção **Biblioteca** do portal.

- `knowledge-base.js`: acervo didático estruturado, metadados e referências (104 registros nesta geração).
- `index.html`: busca, filtros responsivos, abertura de sessões e integração com o tutor.
- A biblioteca é independente do motor de conversa: novos conteúdos podem ser adicionados sem reescrever a interface.

## Estrutura de cada conteúdo

Cada registro contém:

- `id`: identificador estável e único.
- `subject`, `title`, `level`: área, título e etapa sugerida.
- `keys`: sinônimos e termos de busca normalizados pelo tutor.
- `concept`: explicação central.
- `steps`: sequência didática para compreender ou resolver.
- `example`: exemplo desenvolvido.
- `practice`, `answer`: questão de recuperação ativa e resposta esperada.
- `source`, `sourceUrl`: referência externa para aprofundamento.
- `reviewStatus`, `reviewedAt`: estado editorial e data de revisão do registro.
- `code`: habilidade BNCC quando aplicável e conhecida.

## Critérios editoriais

1. Preferir documentos normativos, órgãos públicos, universidades e instituições científicas.
2. Separar definição, procedimento, exemplo e aplicação.
3. Incluir ao menos uma questão que possa ser respondida pelo próprio conteúdo.
4. Evitar dados voláteis (população atual, rankings, taxas, preços) sem data, fonte e atualização.
5. Não transformar inferências em fatos; explicitar aproximações, condições e limites.
6. Não atribuir aprovação, endosso ou revisão institucional a uma síntese autoral.
7. Revisar cálculos, unidades, gabaritos, linguagem e adequação à etapa escolar antes de publicar.
8. Em caso de dúvida, preferir resposta limitada e encaminhar para fonte primária.

## Referências gerais

- BNCC — MEC: https://basenacionalcomum.mec.gov.br/a-base
- Matrizes e escalas — Inep/SAEB: https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/saeb/matrizes-e-escalas
- IBGE Educa: https://educa.ibge.gov.br/
- NASA — Planetas: https://science.nasa.gov/solar-system/planets/

As matrizes do SAEB são referências de avaliação e não equivalem ao currículo completo. A BNCC orienta a organização curricular, mas a etapa indicada em cada registro é uma sugestão de estudo, não uma classificação oficial de habilidade.

## Limites conhecidos

- O acervo é local, finito e não aprende automaticamente com conversas.
- A referência externa pode exigir internet; o conteúdo sintetizado permanece disponível offline.
- A presença de uma referência não significa que cada frase foi validada pela instituição citada.
- O motor local não substitui professor, livro didático, currículo da rede ou uma IA generativa com recuperação de fontes.
- Conteúdos de saúde, direito, finanças e segurança devem ser tratados com cautela e fontes especializadas.

## Como adicionar conteúdo

1. Adicione um novo registro usando a função `add(...)` em `knowledge-base.js`.
2. Use um `id` único e termos em `keys` que correspondam à linguagem natural dos estudantes.
3. Escreva explicação, passos, exemplo, exercício e resposta de forma coerente entre si.
4. Escolha uma referência primária adequada e preencha a URL.
5. Atualize a data de revisão e a habilidade BNCC somente se tiver certeza.
6. Execute o autoteste na seção **QA** e teste manualmente a busca, a sessão e o exercício no celular e no computador.

## Testes automatizados disponíveis no portal

A seção QA verifica quantidade mínima de conteúdos, preenchimento de campos didáticos, presença de exercícios e referências, além de testes do motor de respostas. Esses testes estruturais não substituem revisão pedagógica humana ou validação independente de todos os fatos.

## Inteligência local — segunda geração

A recuperação local usa pontuação de relevância sobre título, identificador, sinônimos, área, etapa, explicação e termos-chave. A pontuação prioriza correspondência exata e título, depois sinônimos e cobertura de palavras. A recuperação não é um modelo generativo e não deve ser apresentada como compreensão humana.

O tutor oferece modos de explicação, exemplo, etapas, prática, resumo, aplicação e referência quando o pedido é claro. Se o assunto não tiver correspondência suficiente, a resposta deve declarar o limite da base em vez de inventar fatos.

Os cartões da biblioteca permitem expandir explicação, etapas, exemplo, exercício, resposta esperada e referência antes de abrir uma sessão.

## Cobertura da segunda geração

A expansão adiciona matemática, língua portuguesa, língua inglesa, biologia, física, química, história, geografia, filosofia, sociologia, computação, educação midiática e metodologia de aprendizagem. A indicação de etapa é uma sugestão pedagógica, não uma equivalência oficial de série ou habilidade curricular.

A qualidade dos registros é desigual por natureza: conteúdos introdutórios podem ser mais concisos que unidades completas de livro didático. A biblioteca precisa de revisão editorial contínua, especialmente em tópicos científicos, históricos e de computação que dependem de atualização.


## Terceira geração — aprendizagem adaptativa local

A terceira geração acrescenta uma camada de acompanhamento individual executada no navegador:

- Diagnóstico inicial por disciplina, usando questões existentes no acervo.
- Prática adaptativa que prioriza conteúdos ainda não avaliados ou com domínio estimado inferior a 80%.
- Revisão espaçada com intervalos progressivos de 1, 3, 7 e 14 dias, ajustados pela autoavaliação.
- Indicadores de conteúdos estudados, questões registradas, domínio estimado e conteúdos consolidados.
- Recomendações dos próximos conteúdos com menor domínio registrado.
- Exportação do histórico em JSON e opção de reinicialização local com dupla confirmação.
- Persistência no armazenamento local do navegador; não há sincronização entre dispositivos nem envio automático de dados para servidor.

### Interpretação pedagógica e limites

O diagnóstico usa questões de prática e respostas de referência já presentes na biblioteca. O estudante compara sua resposta com a referência e registra se compreendeu ou precisa revisar. Portanto, o domínio apresentado é uma estimativa baseada em autoavaliação, não uma nota objetiva nem uma correção semântica automática. A revisão espaçada é uma agenda de estudo, não uma garantia de retenção. O histórico é específico do navegador/dispositivo e pode ser perdido ao limpar os dados locais.

A terceira geração é uma camada adaptativa local; ela não adiciona IA generativa, não verifica automaticamente a veracidade de respostas livres e não substitui avaliação docente.


## Quarta geração — inteligência pedagógica assistida

- **Avaliação assistida de respostas livres:** comparação lexical e numérica com resposta de referência; apresenta termos identificados e ausentes, estimativa percentual e confiança; permite revisão humana.
- **Mapas de conhecimento:** agrupa tópicos por palavras-chave, mostrando conteúdos associados e domínio estimado.
- **Trilhas individuais:** prioriza conteúdos ainda não avaliados ou com menor domínio estimado.
- **Sincronização opcional:** integração com Supabase Auth e tabela individual protegida por Row Level Security. O SQL de implantação está em supabase-v4.sql.
- **Modo offline:** avaliação, mapas e trilhas usam dados locais; sincronização requer rede, autenticação e configuração do Supabase.

### Implantação da sincronização
1. Habilite Supabase Auth e configure o provedor de login.
2. Execute supabase-v4.sql no SQL Editor.
3. Informe Project URL e chave pública publishable/anon no módulo.
4. Informe e-mail e senha de uma conta Supabase Auth, autentique-se e execute a sincronização.
5. A rotina mescla o histórico local e remoto por identificador de conteúdo e envia o resultado consolidado. Faça backup JSON antes da primeira sincronização.

Nunca use service_role no navegador. A política RLS limita cada linha ao auth.uid(). A sincronização envia o documento de progresso da conta autenticada. Exporte backup JSON antes de migrar ou sobrescrever histórico entre dispositivos.

### Limites e responsabilidade pedagógica
A avaliação é heurística lexical e numérica, não modelo semântico. Sinônimos e raciocínios equivalentes podem não ser reconhecidos. Não use a pontuação isoladamente para notas ou decisões escolares. A revisão humana é parte do processo. Os mapas são agrupamentos temáticos, não grafos de pré-requisitos curriculares validados. A trilha recomenda com base no histórico local, não substitui planejamento docente.
