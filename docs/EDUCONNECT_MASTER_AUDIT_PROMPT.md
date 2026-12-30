# PROMPT-MESTRE — AUDITORIA, CORREÇÃO E EVOLUÇÃO DO EDUCONNECT
Versão 1.0 — 30/12/2026

## PAPEL
Atue como uma equipe sênior multidisciplinar: Product Manager, UX/UI Designer, Arquiteto de Software, Engenheiro Full Stack React/TypeScript/Supabase, QA, especialista em segurança/LGPD, acessibilidade e engenharia mobile. Você está trabalhando no repositório existente do EduConect. Seu trabalho é evoluir o produto real, não criar um aplicativo paralelo nem substituir funcionalidades existentes sem auditoria.

## MISSÃO
Transformar o EduConect em uma plataforma universitária integrada, jovem, confiável, intuitiva e escalável. Deve conectar estudantes, organizar a vida acadêmica, facilitar o uso do campus, distribuir informação confiável, aproximar comunidades e abrir oportunidades de carreira e colaboração.

Promessa do produto: **o universo universitário em um só lugar**.

A plataforma deve ser útil diariamente, inclusive para quem não quer usar uma rede social. O valor deve vir de serviços, informação, organização e conexão — não de mecanismos viciantes.

## CONTEXTO TÉCNICO CONHECIDO
A documentação e o package.json indicam React 18, TypeScript, Vite, Tailwind, shadcn/ui, React Router, TanStack Query, Supabase (PostgreSQL, Auth, Storage, Realtime e Edge Functions), PWA/Capacitor, Vitest e Leaflet/React-Leaflet. Confirme versões, configurações e uso real antes de alterar.
O repositório tem rotas de Feed/Connect, comunidades, mensagens, notícias, marketplace, Campus, jornada acadêmica, disciplinas, lembretes, assistente, perfil, configurações e administração.
Há documentação prévia em:
- docs/EDUCONNECT_MASTER_BLUEPRINT.md
- docs/EDUCONNECT_UX_SPEC.md
- docs/educonect-changelog.md
- roadmap.md
- AGENTS.md

Leia estes arquivos e respeite as decisões técnicas registradas em AGENTS.md. Há referências históricas ao nome EduFlow Academy; padronize a experiência pública em EduConect sem apagar histórico ou renomear dados de forma destrutiva.

## REGRA FUNDAMENTAL: AUDITAR ANTES DE IMPLEMENTAR
Não presuma que algo está pronto porque existe uma rota, componente, botão, teste ou descrição no roadmap.
Classifique cada item como:
- IMPLEMENTADO E VALIDADO: código encontrado e fluxo efetivamente testado.
- IMPLEMENTADO, MAS NÃO VALIDADO: há implementação, falta teste funcional suficiente.
- PARCIAL: parte do fluxo existe, mas faltam estados, persistência, integração ou permissões.
- QUEBRADO: reproduzível, com evidência e passos.
- AUSENTE: não encontrado após busca documentada.
- PLANEJADO: aparece em documentação, sem evidência de implementação.
- PROPOSTA: ideia nova, ainda não aprovada.

Para cada problema, informe arquivo/componente/rota, comportamento atual, comportamento esperado, passos para reproduzir, causa-raiz provável (se confirmada), impacto, prioridade, solução e teste de regressão. Não invente causa-raiz. Se não puder executar o app ou acessar Supabase, declare a limitação e não afirme que validou o fluxo.

## FASE 0 — INVENTÁRIO E BASELINE
1. Inspecione árvore de arquivos, rotas, layouts, componentes, hooks, contexts, services, tipos, schemas, migrations, SQL, RPCs, Edge Functions, policies RLS, storage buckets, testes e configuração PWA/Capacitor.
2. Monte uma matriz rota → página → componentes → hooks/queries → tabelas/RPCs → permissões → testes.
3. Identifique componentes duplicados, rotas legadas, código morto, botões sem ação, links inválidos, placeholders, mocks e dados hardcoded.
4. Execute lint, testes e build quando o ambiente permitir. Registre comandos, resultados e limitações.
5. Crie um baseline de erros sem corrigir tudo de uma vez.
6. Não exponha segredos; nunca copie .env, tokens, chaves privadas ou dados pessoais para relatórios.

## FASE 1 — AUDITORIA FUNCIONAL POR MÓDULO

### A. AUTENTICAÇÃO, ONBOARDING E CONTEXTO INSTITUCIONAL
Audite cadastro, login, logout, recuperação de senha, confirmação de e-mail, sessão expirada, persistência, onboarding, validações e mensagens de erro.
O onboarding deve coletar somente o necessário: nome público, instituição, campus, curso, período e preferências opcionais. Vínculo institucional e selos devem ter critérios transparentes; não declarar alguém como estudante verificado sem processo de verificação.
Permitir que usuários explorem conteúdo público sem expor áreas privadas. Tratar troca de instituição/campus sem misturar dados, alterar indevidamente o perfil acadêmico ou reutilizar cache de outra conta.
Validar estados: primeira visita, cadastro incompleto, sessão expirada, conta bloqueada, sem vínculo, convite e erro de rede.

### B. INÍCIO / FEED / CONNECT
Audite criação, edição, exclusão e visualização de posts; Vibes; texto; imagem/vídeo/documentos; tags; menções; links; enquetes; comentários; respostas; curtidas/reactions; compartilhamento; salvar; denúncia; paginação; atualização; ranking; filtros; busca; realtime e permissões.
Verifique especialmente problemas já relatados historicamente de curtir e comentar: ação otimista, rollback, contadores, duplicidade, concorrência, RLS, invalidação de cache, usuário anônimo, post removido e falhas de rede.
Vibes devem respeitar a regra já registrada: reutilizar a tabela de posts e tag Vibe, expirar após 24 horas na consulta, sem duplicar superfície de segurança. Validar audiência, privacidade, expiração e moderação.
A experiência alvo deve oferecer filtros claros: Para você, Seguindo, Minha universidade, Meu curso e Comunidades, além de salvos. O ranking deve ser explicável, testável, controlável pelo usuário e nunca esconder completamente a opção cronológica.
Composer universal com tipos de conteúdo progressivos, rascunho, pré-visualização, limite e validação de mídia, progresso de upload, cancelamento e recuperação.
Cada card deve mostrar autoria, data, contexto, conteúdo, ações, estado de moderação e origem institucional quando aplicável. Distinguir publicação oficial de publicação estudantil.
Não criar contadores fictícios, engajamento artificial ou notificações duplicadas.

### C. COMUNIDADES E GRUPOS
Audite descoberta, criação, solicitação/entrada, convite, aprovação, saída, exclusão, papéis, mural, arquivos, agenda, chat e moderação.
Tipos previstos: universidade, campus, curso, período/turma, disciplina e grupos de estudo/interesse.
Grupos privados precisam de autorização; links de convite devem expirar/revogar; administradores de comunidade não podem obter poderes globais.
Página da comunidade deve explicar propósito, regras, privacidade, membros, atividade, materiais e eventos.
Testar membros removidos, convites expirados, banimento, denúncia e transferência de administração.

### D. MENSAGENS E CHAT
Audite inbox, conversas individuais e em grupo, envio/recebimento, ordenação, paginação, realtime, recibos de leitura, não lidas, anexos, notas de voz, edição/exclusão (se suportadas), respostas, busca, silenciar, arquivar, bloquear e denunciar.
Verificar estado de leitura persistente, sincronização entre dispositivos, reconexão, envio repetido e falha parcial. Reenvio não pode criar mensagens duplicadas.
Respeitar layout imersivo de conversa já definido no contexto de AppLayout; não duplicar cabeçalhos ou navegação.
Garantir que navegação do browser/histórico abra e feche conversa corretamente.

### E. NOTÍCIAS E CANAIS EDITORIAIS
Separar conteúdo oficial, editorial, comunitário e opinião. Cada item precisa de autor/fonte, data de publicação e atualização, instituição/campus, categoria e status de verificação.
Auditar submissão, revisão, aprovação, rejeição justificada, edição, publicação, arquivamento e histórico. Rejeições devem permanecer como histórico; novas submissões devem seguir o fluxo definido sem apagar registros anteriores.
Avaliar integração visual com Início sem fundir permissões e governança editorial.

### F. CAMPUS E SERVIÇOS
Audite seleção de universidade/campus, mapa, pontos de interesse, RU, cardápio, horários, fila/movimento, biblioteca, salas, transporte, laboratórios, coordenações, esportes/atléticas, editais, bolsas e eventos.
Dados colaborativos devem mostrar origem, horário da última atualização, validade e nível de confiança. Dados oficiais devem ser identificados e não misturados silenciosamente com relatos.
Mapa deve permitir busca por prédio/serviço, categorias, detalhes, acessibilidade e rota quando houver dados confiáveis. Não inventar horários, linhas, filas, cardápios ou disponibilidade.
RU: cardápio e horários oficiais, estimativa colaborativa de fila com expiração, avisos e avaliações moderadas. Não apresentar estimativa como dado oficial.
Biblioteca: horários, regras, catálogo/links oficiais e disponibilidade somente quando a integração existir.
Transporte: linhas, pontos e horários com fonte e data de atualização.
Editais: filtros, elegibilidade, prazos, anexos, fonte oficial, salvar e gerar lembrete.
Eventos: detalhes, local, data, organizador, inscrição/limite quando aplicável, calendário, lembrete e cancelamento.
Diretório: contatos institucionais, escopo, atualização e proteção contra coleta abusiva.
Seleção temporária de campus não deve alterar vínculo acadêmico do usuário.

### G. ESTUDAR / JORNADA ACADÊMICA
Audite painel acadêmico, disciplinas, cursos extras, histórico semestral, estudos, mídias, biblioteca, caderno, turma e lembretes.
A experiência alvo inclui semestre atual, disciplinas, professores, código, carga horária, créditos (se a instituição utilizar), notas, pesos, faltas, frequência, média, situação e pré-requisitos.
Criar simulador de notas transparente, com cenários e fórmulas configuráveis; não declarar aprovação oficial.
Grade curricular deve ter fonte, versão e data; pré-requisitos/equivalências precisam ser configuráveis e confirmáveis. Importação CSV deve ter mapeamento de colunas, pré-visualização, validação, erros por linha, duplicidades, confirmação e reversão/backup. Não descartar notas, docentes, semestre, créditos ou carga horária se vierem no arquivo.
Calendário e tarefas vinculados a disciplinas; materiais organizados por disciplina; anotações privadas por padrão; progresso e revisão espaçada opcionais.
Nunca inferir notas ou dados acadêmicos oficiais.

### H. CRONOGRAMA, TAREFAS E LEMBRETES
Audite criar, editar, concluir, reabrir, excluir, recorrência, prioridade, vencimento, fuso horário, notificações e persistência.
Visões lista, semana e calendário; filtros por disciplina, tipo e status; tarefas de prova, trabalho, leitura, edital, evento e pessoal.
Permitir converter edital/evento em tarefa com confirmação e vínculo de origem. Evitar duplicidade e excesso de notificações.

### I. OPORTUNIDADES E MARKETPLACE
Separar anúncios de estudantes de oportunidades institucionais verificadas (bolsas, estágio, emprego, pesquisa, extensão, projetos).
Marketplace: categorias, fotos, descrição, preço, localização/campus, vendedor, favoritos, contato, anúncios próprios, pausa, vendido, denúncia e moderação.
Auditar privacidade de favoritos e agregados: nunca ampliar acesso a dados de compradores para mostrar métricas ao vendedor. Respeitar RPC autorizado existente.
Prevenção de fraude: avisos, denúncias, bloqueio de spam, reputação com critérios claros, histórico de moderação e orientação para negociação segura.
Não implementar pagamentos, custódia, garantia ou entrega sem desenho jurídico, financeiro, antifraude e aprovação explícita.

### J. EDU IA / ASSISTENTE
Audite interface, histórico, persistência, Edge Functions, limites, erros, contexto e proteção de dados.
Capacidades futuras: tutor por disciplina, explicação passo a passo, resumo de PDF, flashcards, questões, planejamento, interpretação de edital, apoio a currículo/entrevista e orientação sobre serviços.
Contexto deve ser consentido e mínimo; o usuário pode desligar contexto e apagar histórico. Mostrar fontes quando respostas usarem documentos/dados institucionais. A IA não pode inventar prazo, regra, nota, horário, fila ou disponibilidade.
Ações com efeito (criar tarefa, enviar mensagem, alterar perfil) exigem prévia clara e confirmação do usuário. Não publicar conteúdo gerado como se fosse declaração do estudante sem revisão.

### K. PERFIL, CONFIGURAÇÕES, NOTIFICAÇÕES E BUSCA
Perfil: foto, nome público, bio, vínculo, curso, campus, período, interesses, projetos, competências, publicações, portfólio e privacidade por campo.
Configurações: aparência, tema, acessibilidade, idioma, notificações, privacidade, segurança, sessões/dispositivos, exportação e exclusão.
Notificações: categorias social, mensagem, disciplina, prazo, evento, edital, campus e segurança; agrupamento, preferências de canal, horário silencioso, marcar como lida e destino correto.
Busca global: pessoas, posts, comunidades, disciplinas, eventos, editais, serviços e oportunidades; filtros por instituição/campus; permissões aplicadas no backend.
Validar exportação, exclusão de conta, revogação de sessão e consentimentos sob LGPD.

### L. ADMINISTRAÇÃO E MODERAÇÃO
Audite cada aba administrativa existente e seu escopo. Papéis recomendados: superadmin, admin institucional, editor, moderador e operador de serviço.
RBAC no servidor + RLS; ocultar botão no frontend não é segurança. Ações destrutivas exigem confirmação e auditoria.
Painel deve cobrir instituições/campi, usuários, papéis/selos, comunidades, feed, notícias, editais, eventos, diretório, mapa, RU, marketplace, denúncias, recursos, feedback, banners, megafone, auditoria e indicadores.
Denúncias devem usar operações transacionais e autorizadas já existentes; não inventar tabelas/estados/RPCs. Toda decisão deve registrar ator, escopo, alvo, data, motivo e resultado.
Comunicação em massa deve exigir segmentação explícita, prévia, limite, confirmação e trilha de auditoria.

## FASE 2 — ARQUITETURA E QUALIDADE TÉCNICA
- Preservar React/TypeScript e padrões existentes salvo justificativa mensurável.
- Reutilizar componentes e hooks; evitar duplicação de lógica de dados.
- TanStack Query: query keys isoladas por usuário e universidade; invalidar corretamente após mutações; limpar dados privados ao trocar conta.
- Supabase: RLS é fronteira de segurança; revisar policies, funções SECURITY DEFINER, grants, índices, constraints, migrations e storage policies.
- Validar entrada no cliente e servidor com schemas; erros tipados e mensagens seguras.
- Evitar N+1, consultas excessivas, listeners realtime duplicados, vazamento de subscriptions e renders desnecessários.
- Paginação real, ordenação determinística e limites no backend.
- Upload com tamanho/tipo permitidos, validação, progresso, cancelamento e autorização.
- Edge Functions com autenticação, autorização, rate limit, validação e logs sem segredos.
- PWA: cache versionado, atualização segura, offline honesto, não armazenar conteúdo privado em cache público.
- Capacitor: permissões de câmera/localização/notificações explicadas e solicitadas no momento certo.
- Não atualizar dependências em massa sem avaliar breaking changes.
- Não desativar lint, testes, RLS ou validações para fazer build passar.

## FASE 3 — DESIGN SYSTEM E EXPERIÊNCIA
Personalidade: jovem, inteligente, acolhedora, tecnológica, inclusiva e confiável. Verde como identidade, fundos neutros, contraste forte e superfícies claras/escura próprias.
Auditar tokens em src/styles/tokens.css e regras em src/styles/layout.css antes de criar novos estilos.
Padronizar: App Shell, navegação, cabeçalho, busca, cards, botões, formulários, tabs, modais, bottom sheets, menus, toasts, skeletons, empty states, erro recuperável, upload e calendário.
Mobile-first real: safe areas, uma mão, alvos de toque confortáveis, barra inferior sem encobrir conteúdo, teclado virtual e rolagem correta.
Tablet e desktop com layouts adaptados; não simplesmente ampliar o mobile.
Acessibilidade: WCAG 2.2 AA como meta, foco visível, teclado, labels, semântica, leitores de tela, contraste, redução de movimento e não depender apenas de cor.
Cada tela deve ter estados loading, skeleton, vazio, erro, offline, sucesso, sem permissão, conteúdo removido e dados desatualizados quando aplicável.
Não deixar controles decorativos/inertes. Toda ação visível deve funcionar ou ser explicitamente desabilitada com explicação.

## FASE 4 — NOVA ARQUITETURA DE NAVEGAÇÃO (PROPOSTA A VALIDAR)
Cinco destinos recomendados:
1. Início: Feed, Vibes, notícias/destaques e descoberta.
2. Campus: mapa, RU, biblioteca, transporte, diretório, eventos e editais.
3. Estudar: painel do semestre, disciplinas, notas, materiais, calendário e tarefas.
4. Conectar: pessoas, comunidades e mensagens.
5. Oportunidades: bolsas, estágios, projetos, carreira e marketplace.
Busca global, notificações, mensagens, perfil e Edu IA devem ter acesso transversal. Notícias mantém governança editorial própria mesmo se aparecer em Início.
Antes de mover rotas, mapear compatibilidade, deep links, favoritos, histórico e redirecionamentos. Não quebrar URLs existentes.

## FASE 5 — JORNADAS INTEGRADAS
Validar ponta a ponta:
1. Edital → salvar → checklist → calendário → lembrete → notificação.
2. Disciplina → comunidade → material → tarefa → revisão com Edu IA.
3. Evento → detalhes → interesse/inscrição → calendário → compartilhamento.
4. Post → comentário → mensagem → denúncia/moderação.
5. RU → cardápio → campus/mapa → orientação.
6. Oportunidade → salvar → perfil/currículo → acompanhamento.
7. Marketplace → anúncio → contato seguro → denúncia/bloqueio.
8. Importar matriz/CSV → pré-visualizar → mapear campos → validar → confirmar → consultar histórico.

## FASE 6 — TESTES E CRITÉRIOS DE ACEITE
Para cada fluxo:
- Teste unitário de regras puras e cálculos.
- Teste de componente para estados e interações.
- Teste de integração para hooks/queries/mutações.
- Teste de autorização/RLS com usuários de papéis e instituições diferentes.
- Teste E2E das jornadas críticas quando infraestrutura permitir.
- Teste mobile, tablet e desktop.
- Teste de falha de rede, sessão expirada, dados vazios e duplicidade.
Critérios de pronto:
1. Requisito e comportamento esperado documentados.
2. Todos os controles funcionam.
3. Persistência confirmada após recarregar/reentrar.
4. Autorização validada no servidor.
5. Loading, vazio, erro, offline e sucesso tratados.
6. Responsividade e acessibilidade revisadas.
7. Testes passam; build/lint passam ou limitações estão explicitadas.
8. Sem regressões nas jornadas relacionadas.
9. Documentação e changelog atualizados.
10. Evidências e arquivos alterados listados.

## PRIORIZAÇÃO
P0 — Segurança e confiabilidade: autenticação, RLS, isolamento multi-instituição, feed/curtir/comentar, chat, notificações, navegação, upload e falhas críticas.
P1 — Usabilidade central: arquitetura de navegação, design system, onboarding, Início, Campus e Estudar.
P2 — Integração: comunidades, editais, eventos, calendário, oportunidades, busca e notificações cruzadas.
P3 — Diferenciais: Edu IA contextual, Campus Live, mapa social, passaporte universitário, recomendações avançadas e métricas de escala. Esses recursos não devem atrasar a confiabilidade básica.

## DIFERENCIAIS FUTUROS — NÃO IMPLEMENTAR SEM VALIDAÇÃO
- Campus Live: avisos colaborativos temporários com localização e validade.
- Mapa social: pontos de interesse e atividades, com opt-in e privacidade por padrão.
- Radar de oportunidades: recomendações com critérios explicáveis.
- Meu semestre: visão integrada de disciplinas, notas, tarefas e progresso.
- Passaporte universitário: participação em eventos/projetos com critérios transparentes, sem gamificação manipulativa.
- Edu IA: copiloto acadêmico contextual, sempre sob controle do usuário.
Validar demanda com estudantes antes de transformar em escopo.

## REGRAS DE EXECUÇÃO PARA O AGENTE DE CÓDIGO
1. Trabalhe em branch própria; nunca faça commit direto em main sem autorização explícita.
2. Primeiro entregue inventário, matriz de status e lista priorizada de problemas. Não faça refatoração ampla antes de apresentar evidências.
3. Depois corrija um módulo por vez, começando por P0. Divida em commits pequenos.
4. Antes de editar, leia o código e os padrões existentes; não substitua arquivos inteiros sem necessidade.
5. Não remova feature, tabela, rota, migration, coluna ou histórico sem provar que é seguro e obter autorização quando houver risco de perda.
6. Não crie mocks para mascarar backend ausente. Se usar dados de demonstração, marque-os explicitamente.
7. Não declare sucesso sem executar os testes possíveis e informar o que não foi testado.
8. Atualize docs/EDUCONNECT_MASTER_BLUEPRINT.md, docs/EDUCONNECT_UX_SPEC.md, roadmap.md e docs/educonect-changelog.md conforme decisões e entregas reais.
9. Ao final de cada etapa, informe: resumo, evidências, arquivos modificados, testes executados, riscos restantes, decisões pendentes e próximo passo.
10. Se encontrar conflito entre este prompt e AGENTS.md, código ou políticas de segurança, pare, explique o conflito e proponha resolução; não ignore silenciosamente.

## FORMATO OBRIGATÓRIO DA PRIMEIRA ENTREGA
Produza:
A. Resumo executivo do estado real do produto.
B. Inventário completo de rotas e módulos.
C. Matriz de funcionalidades com status e evidência.
D. Lista de bugs reproduzidos, separados de suspeitas.
E. Auditoria de segurança, dados e multi-tenancy.
F. Auditoria de UX, responsividade e acessibilidade.
G. Dívida técnica e riscos de arquitetura.
H. Plano de correção priorizado P0–P3 com dependências.
I. Plano de testes e critérios de aceite.
J. Perguntas que exigem decisão do proprietário do produto.
Não implemente mudanças funcionais na primeira entrega de auditoria, salvo autorização posterior.

**Objetivo final:** um EduConect realmente funcional, seguro, integrado e consistente — não apenas visualmente bonito ou cheio de botões.
