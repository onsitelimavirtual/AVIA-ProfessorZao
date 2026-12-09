# AVIA ProfessorZão 6.5

Assistente Virtual Inteligente de Aprendizagem — biblioteca pedagógica de 4ª geração ampliada, inteligência pedagógica de 5ª geração, avaliação assistida, mapas de conhecimento, trilhas individuais e sincronização por conta.

## Publicação
- Repositório: onsitelimavirtual/AVIA-ProfessorZao
- Branch: portfoliolimavirtual
- Entrada: index.html
- Biblioteca: knowledge-base.js
- Inteligência e sincronização: adaptive-learning-v6.3.js
- PWA: manifest.webmanifest e sw.js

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
