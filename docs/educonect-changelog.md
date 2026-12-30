# EduConect — Histórico de evolução

Este arquivo registra decisões e entregas relevantes do produto. Não substitui o [Mapa Mestre](./EDUCONNECT_MASTER_BLUEPRINT.md).

## 2026-12-30 — Mapeamento inicial do produto
- Criada a primeira versão do Mapa Mestre do EduConect.
- Inventariadas as rotas principais e secundárias, módulos, componentes centrais, tecnologia e áreas administrativas.
- Separado o que foi observado no código daquilo que aparece apenas como planejamento ou proposta.
- Definida a direção de produto: plataforma integrada para conectar, estudar, viver o campus, informar e desenvolver a carreira.
- Próximo foco: auditoria funcional e técnica do Feed/Connect e autenticação; nenhuma alteração funcional foi feita nesta rodada.
- Referência técnica: branch `main` inspecionada em 2026-12-30.

## 2026-12-30 — Especificação detalhada de UX
- Criado `docs/EDUCONNECT_UX_SPEC.md` com sequência de telas, funções, regras e integrações para Início, Campus, Estudar, Conectar e Oportunidades.
- Especificados Edu IA, busca global, notificações, perfil, configurações, painel administrativo, design system e jornadas integradas.
- Definidos princípios de experiência, critérios de aceite e prioridades P0–P3.
- Nenhuma alteração funcional no aplicativo nesta etapa.

## 2026-12-30 — Prompt-mestre de auditoria e evolução
- Criado `docs/EDUCONNECT_MASTER_AUDIT_PROMPT.md`.
- Consolidado roteiro multidisciplinar para auditar o estado real do código antes de implementar mudanças.
- Detalhados módulos: autenticação, Feed/Vibes, comunidades, chat, editorial, Campus, jornada acadêmica, lembretes, marketplace/oportunidades, Edu IA, perfil, notificações, busca e administração.
- Incluídos requisitos de arquitetura, Supabase/RLS, multi-tenancy, PWA/Capacitor, LGPD, acessibilidade, testes e critérios de aceite.
- Separados itens implementados, parciais, quebrados, ausentes, planejados e propostas.
- Definida execução por fases, prioridade P0–P3 e regra de não alterar a main nem fazer refatoração ampla antes da auditoria.
- Nenhuma alteração funcional no aplicativo nesta etapa.
