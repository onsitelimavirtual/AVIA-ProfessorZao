# AVIA ProfessorZão 6.5 — Matriz de prontidão comercial

**Status: implementação técnica inicial do aceite concluída; não homologado juridicamente nem certificado.**

| Tema | Situação identificada | Evidência/ação necessária antes da venda |
|---|---|---|
| Identificação do fornecedor | Dados empresariais incompletos | Razão social, CNPJ/CPF aplicável, endereço, contato e responsável |
| Termos e privacidade | Minutas integradas ao produto | Revisão por advogado brasileiro e aprovação do controlador |
| Aceite contratual | Fluxo clickwrap implementado; tabela `avia_legal_acceptances` aplicada com RLS e INSERT/SELECT por titular | Testar em navegador com contas reais; validar troca de versão, Google OAuth, bloqueio de acesso e exportação da evidência; revisão jurídica pendente |
| Menores | Produto voltado também a crianças | Fluxo de responsável, melhor interesse, base legal, consentimento quando aplicável |
| Supabase Auth | Integração existente | Revisar configurações Auth, MFA, proteção contra senhas vazadas e políticas de sessão |
| RLS | Tabela de progresso possui RLS/policies conforme inspeção anterior | Auditar todas as tabelas, views, funções, buckets e políticas de produção |
| Sincronização | Progresso sincronizado por conta | Testes E2E de isolamento, exclusão, restauração, conflito e troca de conta |
| Dados locais | localStorage usado | Explicar retenção local, logout, exportação e exclusão; testar perfis compartilhados |
| Fornecedores | Supabase, jsDelivr e Google OAuth opcional no código | Inventariar contratos, suboperadores, países, DPA e transferência internacional |
| Cookies/analytics | Inventário não concluído | Varredura de domínios, cookies, pixels e consentimento quando aplicável |
| Pagamentos | Checkout não comprovado no código analisado | Identificar gateway, fluxo de cancelamento, reembolso e reconciliação |
| Segurança | RLS parcial e publishable key no frontend | Nunca expor service_role; revisar CSP, headers, dependências, secrets e pentest |
| Incidentes | Processo operacional não comprovado | Plano, responsáveis, comunicação interna e procedimento ANPD/titulares |
| Retenção | Prazos não definidos | Matriz por categoria, descarte e ciclo de backups |
| Direitos dos titulares | Canal provisório indicado | Procedimento, SLA, validação de identidade e registro de solicitações |
| Acessibilidade | Recursos de interface existentes | Auditoria WCAG/ABNT e testes com usuários |
| Pedagogia | Motor heurístico local | Revisão curricular, amostragem de respostas, vieses, explicabilidade e revisão humana |
| SLA e suporte | Não formalizados para AVIA | Definir disponibilidade, suporte, manutenção, resposta e limites |
| Propriedade intelectual | Copyright declarado | Inventário de autoria, licenças open source, fontes e permissões de conteúdo |
| Continuidade | PWA e hospedagem web | Backup, recuperação, RTO/RPO e plano de continuidade |

## Condição para comercialização
Não anunciar como “LGPD certificado”, “100% seguro”, “validado juridicamente” ou “homologado” antes das respectivas auditorias. O documento não substitui DPIA/RIPD quando necessário, contratos com operadores, parecer jurídico, pentest, QA pedagógico ou teste de produção.

## Valuation — premissas
O valor de mercado não decorre do texto jurídico nem do número de funcionalidades. Deve ser sustentado por receita recorrente, retenção, crescimento, margem bruta, CAC/LTV, churn, propriedade intelectual comprovada, qualidade técnica, contratos e risco operacional. Referência de mercado brasileira publicada em 2025 apontou múltiplos médios de receita projetada de 1,7x para software B2B e 1,4x para educação. Aplicar a um ativo sem receita é inadequado.

Para sustentar valuation de R$ 200.000 usando esses múltiplos indicativos:
- Software B2B a 1,7x: ARR aproximada de R$ 117.647 (MRR de R$ 9.804).
- Educação a 1,4x: ARR aproximada de R$ 142.857 (MRR de R$ 11.905).

São referências matemáticas ilustrativas, não oferta, laudo ou garantia de preço. Avaliação independente deve normalizar receita, margem, dívida, risco, concentração e estágio do negócio.