# EduConect — Mapa Mestre do Produto
> Documento vivo de produto, UX e arquitetura. Versão 1.0 — 30/12/2026.
> Base de análise: repositório `grade-glide-suite`, branch `main`, commit inspecionado em 30/12/2026.
> Regra de leitura: **Implementado** = evidência encontrada no código; **Planejado** = intenção em documentos/roadmap; **Proposta** = recomendação ainda não aprovada.

## 1. Visão e posicionamento

**EduConect** é uma plataforma integrada para a vida universitária: conecta estudantes, organiza a jornada acadêmica, centraliza serviços e informações do campus, facilita oportunidades e oferece assistência inteligente.

Promessa: **o universo universitário em um só lugar**.

O produto deve resolver cinco necessidades contínuas:
1. Conectar pessoas, turmas, comunidades e instituições.
2. Apoiar o estudo e a organização acadêmica.
3. Facilitar a vida prática no campus.
4. Informar sobre notícias, editais, eventos e oportunidades.
5. Preparar o estudante para carreira, projetos e próximos passos.

Princípio central: os módulos não devem ser ilhas. Uma publicação pode gerar um evento; um edital pode gerar lembrete; uma disciplina pode conectar o aluno a uma comunidade; a IA pode usar contexto autorizado para apoiar o estudante.

## 2. Estado do repositório e tecnologia

- Frontend: React 18, TypeScript, Vite, Tailwind CSS e shadcn/ui.
- Navegação: React Router.
- Dados/cache: TanStack Query.
- Backend: Supabase (PostgreSQL, Auth, Storage, Realtime, Edge Functions e RLS).
- Mobile: PWA e Capacitor (Android/iOS).
- IA: Edge Functions e interface de assistente.
- Testes: Vitest; há testes para feed ranking, navegação, agrupamento de Vibes, recursos do Campus e propostas editoriais.
- Estilos centrais: `src/styles/tokens.css`, `src/styles/layout.css`.

O repositório ainda contém referências históricas ao nome EduFlow Academy. A identidade pública e os novos documentos devem usar EduConect. Não remover documentos históricos sem decisão explícita.

### Princípios técnicos já registrados no código
- Isolamento de dados por conta e universidade no cache.
- RLS no banco como fronteira real de segurança; filtros no frontend não substituem RLS.
- Páginas carregadas sob demanda.
- Contexto de universidade/campus/curso/período no Tenant.
- Conversa de mensagens pode entrar em layout imersivo.
- Vibes reutilizam a tabela de posts e expiram após 24 horas na consulta.
- Moderação deve usar operações autorizadas e transacionais.
- Reutilizar telas/consultas de Campus no painel administrativo quando possível.

## 3. Mapa da navegação atual

### Navegação principal (mobile e desktop)
1. **Feed** — `/connect` (a raiz `/` também abre Connect).
2. **Mercado** — `/marketplace`.
3. **Notícias** — `/news`.
4. **Utilitários** — `/campus`.
5. **Comunidades** — `/communities`.

O cabeçalho inclui atalho para Chat, notificações e perfil. O menu lateral expõe outras áreas. A assistente flutuante é carregada no layout global.

### Rotas mapeadas
- Acesso: `/auth`, `/reset-password`, `/legal`, `/onboarding`.
- Social: `/`, `/connect`, `/communities`, `/community/:id`, `/messages`.
- Editorial: `/news`, `/newsroom/:id`.
- Mercado: `/marketplace`, `/marketplace/item/:id`, `/marketplace/loja/:id`, `/marketplace/minha-loja`, compatibilidade `/shop/:id`, `/listing/:id`, `/my-shop`.
- Campus: `/campus`, `/campus/ru`, `/campus/map`, `/campus/library`, `/campus/transport`, `/campus/scholarships`, `/campus/scholarships/:id`, `/campus/events`, `/campus/events/:id`, `/campus/directory/:kind`, `/campus/directory/:kind/:id`.
- Jornada acadêmica: `/academico`, `/disciplines`, `/disciplines/:id`, `/extra-courses` (redireciona para aba extra), `/reminders`.
- Inteligência: `/assistant`.
- Conta: `/settings`, `/profile`, `/profile/:id`, `/feedback`.
- Administração: `/admin`, `/admin/institutions`.

Observação: a barra inferior tem cinco áreas, mas Disciplinas, Cronograma, Assistente e Painel Acadêmico ficam em rotas secundárias. Isso deve ser revisto no desenho da arquitetura de informação.

## 4. Mapa funcional por módulo

### 4.1 Feed / Connect — `/connect`
**Objetivo:** ser a praça digital da comunidade universitária.

**Evidência encontrada:** criação de posts, Vibes com duração de 24h, upload de mídia, curtidas, salvar/remover salvos, edição/exclusão de publicações, comentários, compartilhamento, ranking contextual e paginação/atualização. Há suporte a tags e contexto de universidade/comunidade. O código contém tratamento de erros para carregamento, curtidas e comentários.

**Experiência futura proposta:**
- Abas internas: **Para você | Seguindo | Minha universidade | Meu curso | Comunidades | Salvos**.
- Vibes no topo, com expiração visível e privacidade clara.
- Composer universal: texto, foto, vídeo, artigo, documento, enquete e evento.
- Cards consistentes por tipo, com acessibilidade, autoria, origem e contexto.
- Comentários em painel dedicado, respostas encadeadas, editar/excluir próprios comentários e denunciar.
- Reações configuráveis, salvar em coleções, compartilhar link e controlar audiência.
- Feed com explicação leve de relevância, controles de preferência e opção cronológica.
- Estados completos: carregando, vazio, offline, erro, conteúdo removido e sem permissão.

**A validar:** funcionamento real de curtidas/comentários em sessão, contadores, duplicidade de ações, paginação, upload, permissões e realtime. Não declarar corrigido sem teste.

### 4.2 Comunidades — `/communities` e `/community/:id`
**Objetivo:** organizar pertencimento e colaboração acadêmica.

**Tipos identificados no código:** universidade, campus, curso, período/turma, disciplina e grupos de estudo.

**Futuro proposto:**
- Descobrir, participar, criar grupo e gerenciar convites.
- Página de comunidade com mural, membros, arquivos, agenda, regras e chat.
- Comunidades institucionais verificadas e grupos privados.
- Moderação por responsáveis, denúncias e histórico de ações.
- Recomendações baseadas em universidade, curso, disciplinas e interesses declarados.

### 4.3 Mensagens — `/messages`
**Objetivo:** comunicação direta e em grupo.

**Evidência encontrada:** abas de conversas privadas e comunidades; histórico paginado, recibos de leitura persistentes, estado de não lidas compartilhado, envio de mensagens, notas de voz e layout imersivo ao abrir conversa.

**Futuro proposto:**
- Inbox com busca, filtros, fixados, arquivados e não lidos.
- Conversa individual e de grupo, respostas, anexos, áudio, compartilhamento de posts/eventos e indicadores de entrega/leitura.
- Controles de privacidade, bloqueio, denúncia e silenciamento.
- Estados de conexão e reenvio seguro sem duplicar mensagens.

### 4.4 Notícias e canais editoriais — `/news`, `/newsroom/:id`
**Objetivo:** separar informação verificada de conteúdo social.

**Evidência encontrada:** área de notícias e propostas/redações, reações e canais editoriais com fluxo de aprovação/moderação no painel administrativo.

**Futuro proposto:**
- Feed editorial com filtros: universidade, campus, curso, bolsas, pesquisa, extensão e comunicados.
- Identificação visual de canal oficial/verificado.
- Página de matéria com autor, fonte, data, anexos e compartilhamento.
- Salvar matéria, acompanhar canal e receber alertas configuráveis.
- Propostas de jornais/projetos com submissão, revisão, aprovação, rejeição justificada e histórico.
- Distinguir claramente notícia oficial, conteúdo de comunidade e opinião.

**Integração planejada:** unificar visualmente Notícias com Connect sem eliminar a identidade editorial ou os controles de publicação.

### 4.5 Mercado / Marketplace — `/marketplace`
**Objetivo:** economia e oportunidades dentro do ecossistema universitário.

**Evidência encontrada:** listagens, lojas, detalhes de anúncio, favoritos, ordenação por recentes/preço/popularidade e gestão administrativa de marketplace.

**Futuro proposto:**
- Categorias: livros e materiais, eletrônicos, moradia/repúblicas, serviços, estágios e oportunidades.
- Busca, filtros, localização/campus, faixa de preço e ordenação.
- Perfil de vendedor/loja, reputação, favoritos e anúncios do usuário.
- Fluxo de contato seguro entre comprador e vendedor.
- Denúncias, itens vendidos, pausa/reativação e regras contra fraude.
- Futuramente: transação/pagamento apenas após estudo jurídico, operacional e antifraude.

Não presumir que o app já processa pagamentos ou oferece garantia de transação.

### 4.6 Campus / Utilitários — `/campus`
**Objetivo:** centralizar a vida prática da universidade.

**Evidência encontrada na tela principal:** seleção de campus; resumo do Restaurante Universitário; cardápio e estimativa de fila quando há dados; biblioteca e disponibilidade de salas; serviços; eventos.

**Submódulos identificados:**
- **Mapa do Campus** — mapa e pontos de interesse.
- **Transporte** — informações de transporte.
- **Laboratórios** — diretório por tipo.
- **Editais e bolsas** — listagem e detalhe de oportunidades.
- **Esportes e atléticas** — diretório.
- **Coordenações** — diretório.
- **Biblioteca** — salas e disponibilidade.
- **Eventos** — calendário e detalhes.
- **RU** — cardápio, movimento/fila, informações, avaliações e assistente contextual.

**Futuro proposto:**
- Home do Campus configurável por instituição.
- Mapa interativo com blocos, salas, acessibilidade, rotas e serviços.
- RU com cardápio, nutrição estimada, horários, fila colaborativa com validade e avisos oficiais.
- Biblioteca com espaços, horários, ocupação/relatos e regras.
- Transporte com linhas, horários, pontos e alertas.
- Editais com filtros, prazos, elegibilidade, documentos e lembretes.
- Eventos com inscrição, calendário e confirmação de presença.
- Diretório com contatos oficiais e atualização auditável.

### 4.7 Jornada Acadêmica — `/academico`, `/disciplines`
**Objetivo:** acompanhar a trajetória acadêmica e apoiar a aprendizagem.

**Evidência encontrada:** painel acadêmico; disciplinas em curso, cursos extras e histórico por semestre; cadastro de disciplina com nome, código e docente; detalhe da disciplina com abas Painel Geral, Estudos, Mídias, Biblioteca, Caderno e Turma.

**Funções por disciplina:**
- Painel Geral — informações e visão da disciplina.
- Estudos — checklist de conteúdos.
- Mídias — materiais e anexos.
- Biblioteca — livros e referências.
- Caderno — anotações.
- Turma — comunidade/discussão.
- Histórico — arquivar e restaurar períodos.
- Cursos Extras — formação complementar.

**Futuro proposto:**
- Grade curricular oficial por instituição/curso, com importação CSV e validação.
- Pré-requisitos e equivalências, com alertas de bloqueio.
- Notas, pesos, faltas, frequência, carga horária, créditos e professores.
- Simulador de média e cenários de aprovação.
- Calendário acadêmico, provas, trabalhos e entregas.
- Plano de estudos e progresso por disciplina.
- Exportação de histórico e relatórios.

A fonte oficial dos dados curriculares deve ser identificada; não inferir pré-requisitos ou notas automaticamente sem confirmação.

### 4.8 Cronograma e lembretes — `/reminders`
**Objetivo:** impedir que prazos e compromissos passem despercebidos.

**Evidência encontrada:** criar/editar/excluir lembretes, concluir tarefas e classificar urgência por data (atrasado, hoje, amanhã e urgente).

**Futuro proposto:**
- Visões lista, semana e calendário.
- Categorias: prova, trabalho, entrega, aula, bolsa, edital, evento e pessoal.
- Vincular tarefa a disciplina, edital ou evento.
- Recorrência, lembretes configuráveis e sincronização.
- Priorização por prazo e esforço, sem excesso de notificações.

### 4.9 Assistente IA — `/assistant` e assistente flutuante
**Objetivo:** copiloto contextual da vida acadêmica.

**Evidência encontrada:** interface de chat, conversas persistentes e Edge Functions para assistente, leitura de atestado via OCR e apoio ao RU/cardápio.

**Futuro proposto:**
- Tutor por disciplina, explicação passo a passo, resumos, flashcards e questões.
- Planejador de estudos baseado em datas reais.
- Leitura assistida de PDFs e materiais enviados pelo estudante.
- Contexto controlado: universidade, curso, disciplinas, prazos e preferências autorizadas.
- Histórico pesquisável, fontes/citações quando houver consulta documental e controles para apagar conversas.
- Transparência sobre limitações e revisão humana em decisões acadêmicas importantes.

### 4.10 Perfil — `/profile` e `/profile/:id`
**Objetivo:** identidade acadêmica e profissional.

**Evidência encontrada:** perfil com foto, dados de vínculo e preferências de identidade.

**Futuro proposto:**
- Identidade, biografia, universidade, campus, curso e período.
- Interesses, competências, projetos, publicações e portfólio.
- Selos verificados com critérios transparentes.
- Seguidores/seguindo, publicações e atividades públicas.
- Privacidade por campo e controles de bloqueio.
- Perfil profissional opcional e compartilhável.

### 4.11 Configurações e ajuda — `/settings`, `/feedback`
**Evidência encontrada:** tema e paleta, preferências de notificação, janela/volume/frequência, privacidade de perfil/DM/posts, nome público, redefinição de senha, exportação JSON e exclusão de conta; feedback/ajuda.

**Futuro proposto:** organizar em Aparência, Notificações, Privacidade, Conta e Segurança, Dados e acessibilidade. Exibir sessões/dispositivos, consentimentos, exportação completa, exclusão clara e central de suporte.

### 4.12 Administração — `/admin`, `/admin/institutions`
**Objetivo:** governar a plataforma e os dados institucionais.

**Abas encontradas no código:** Visão Geral, Usuários, Selos & Cargos, Comunidades, Editais e bolsas, Eventos, Diretório do Campus, Instituições, Lojas e anúncios, Mapa Campus, Restaurante (RU), Denúncias, Auditoria, Feedbacks, Jornais, Banners e Megafone.

**Futuro proposto:**
- RBAC granular: superadmin, admin institucional, editor, moderador e operador de serviço.
- Painéis por instituição/universidade.
- Gestão de usuários, denúncias, conteúdo, comunidades, selos e canais.
- Cadastro de campus, mapa, RU, eventos, editais e diretórios.
- Auditoria imutável de ações administrativas.
- Métricas de uso, retenção, qualidade e saúde operacional.
- Ferramentas de suporte e comunicação segmentada com limites e confirmação.

## 5. Arquitetura de informação futura — proposta

### Navegação recomendada
Manter cinco destinos principais, mas torná-los mais coerentes:
1. **Início** — feed personalizado, Vibes e atalhos.
2. **Campus** — serviços, mapa, RU, biblioteca, eventos e editais.
3. **Estudar** — painel acadêmico, disciplinas, cronograma e biblioteca pessoal.
4. **Comunidade** — comunidades, chat e pessoas.
5. **Oportunidades** — marketplace, estágios, bolsas e projetos.

Notícias passam a ser uma seção de primeira classe dentro de Início/Campus, com filtro e canal editorial; também podem ter atalho contextual. Perfil, notificações e assistente permanecem acessíveis globalmente.

Esta é uma proposta, não uma mudança aprovada. Antes de implementá-la, testar rótulos, frequência de uso e profundidade dos fluxos.

## 6. Linguagem visual e experiência

### Direção visual proposta
- Identidade própria e consistente, com tokens semânticos.
- Visual moderno, acadêmico e tecnológico; evitar aparência genérica de template.
- Hierarquia clara, tipografia legível, contraste AA e ícones consistentes.
- Cards funcionais, densidade equilibrada e espaços em branco deliberados.
- Microinterações discretas, feedback imediato e skeletons.
- Mobile-first, safe areas, áreas de toque confortáveis e uso com uma mão.
- Desktop/tablet com navegação e densidade adaptadas, não apenas esticadas.
- Tema claro/escuro e preferências respeitadas.

### Padrões obrigatórios de cada tela
1. Título e propósito explícitos.
2. Ação principal evidente.
3. Busca/filtros quando houver volume.
4. Estados de carregamento, vazio, erro, offline e sucesso.
5. Confirmação em ações destrutivas.
6. Acessibilidade por teclado/leitor de tela.
7. Feedback e recuperação de falhas.
8. Responsividade testada em larguras reais.

## 7. Dados, segurança e governança

- Universidade é tenant de negócio; campus/curso/período refinam o contexto.
- RLS deve proteger todas as tabelas com dados privados ou multi-institucionais.
- Nunca confiar apenas em filtros do frontend para isolamento.
- Cache privado deve ser isolado por usuário e universidade e limpo na troca de conta.
- Storage deve aplicar regras por proprietário, tipo de arquivo e visibilidade.
- Operações administrativas sensíveis devem ser autorizadas no servidor e auditadas.
- Minimizar dados pessoais, definir retenção e atender LGPD.
- IA só recebe dados estritamente necessários e autorizados.
- Logs não devem expor tokens, documentos ou dados sensíveis.

## 8. Riscos e pontos de auditoria prioritários

1. **Feed e interações:** o histórico recente do projeto registra problemas de curtir/comentar; verificar RLS, consultas, contadores, duplicidade e UI em sessão real.
2. **Navegação:** rotas e nomes de áreas evoluíram; revisar destinos antigos, histórico do navegador, estado ativo e coerência entre menu lateral e barra inferior.
3. **Identidade:** coexistem referências EduFlow/EduConect e componentes legados; padronizar sem perder histórico.
4. **Notícias x Connect:** planejamento prevê integração, mas rotas e páginas ainda existem separadamente; definir arquitetura antes de fundir.
5. **Campus multi-instituição:** validar filtros de universidade/campus e seleção temporária de campus.
6. **Administração:** revisar permissões por função e isolamento por instituição.
7. **Chat:** testar recibos de leitura, realtime, paginação, notas de voz e estado não lido.
8. **Marketplace:** revisar privacidade de favoritos, contato, denúncias e prevenção de fraude.
9. **PWA/mobile:** validar cache, offline, push, safe areas e comportamento nativo.
10. **Acessibilidade e qualidade:** auditar formulários, foco, contraste, estados vazios e navegação por teclado.

## 9. Plano de trabalho sugerido

### Fase 0 — Inventário e baseline
- [ ] Inventariar todas as rotas, telas, componentes, hooks, tabelas, RPCs, Edge Functions e políticas RLS.
- [ ] Registrar fluxo real de cada módulo e dependências.
- [ ] Executar lint, testes e build; registrar falhas.
- [ ] Testar jornadas críticas em desktop e mobile.

### Fase 1 — Confiabilidade
- [ ] Corrigir autenticação, onboarding e troca de universidade.
- [ ] Corrigir feed, curtidas, comentários, salvos e upload.
- [ ] Validar mensagens e notificações.
- [ ] Corrigir navegação e estados de erro.

### Fase 2 — Experiência e arquitetura
- [ ] Aprovar mapa de navegação e nomenclatura.
- [ ] Consolidar design system.
- [ ] Padronizar cards, formulários, listas, modais e estados.
- [ ] Melhorar onboarding e descoberta de recursos.

### Fase 3 — Integração inteligente
- [ ] Conectar eventos, editais, lembretes, disciplinas e comunidades.
- [ ] Evoluir assistente contextual com permissões claras.
- [ ] Melhorar pesquisa global e notificações relevantes.

### Fase 4 — Escala e ecossistema
- [ ] Administração multi-institucional e RBAC.
- [ ] Métricas e observabilidade.
- [ ] Preparação de publicação mobile.
- [ ] Avaliar monetização e parcerias somente após confiabilidade e validação.

## 10. Como manter este documento vivo

- Atualizar este mapa quando uma tela, rota, regra ou módulo mudar.
- Cada função deve ter status: **Implementado**, **Parcial**, **Planejado**, **Bloqueado** ou **Descontinuado**.
- Registrar data, motivo, impacto, arquivos afetados e testes executados.
- Não marcar como concluído apenas porque o código foi escrito; exigir validação do fluxo.
- Manter decisões de produto separadas de observações técnicas.
- Criar um registro de mudanças por rodada em `docs/educonect-changelog.md`.
- Atualizar o mapa após cada release relevante.

---
**Próxima etapa recomendada:** inventário técnico aprofundado do Feed/Connect e do fluxo de autenticação, seguido de Campus, Mensagens, Mercado, Jornada Acadêmica e Administração. Cada módulo deve receber um documento próprio com telas, componentes, dados, permissões, estados, testes e backlog.
