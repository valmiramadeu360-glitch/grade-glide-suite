# EduConect — Especificação de UX e navegação
> Versão 1.0 — 30/12/2026
> Documento complementar ao [Mapa Mestre](./EDUCONNECT_MASTER_BLUEPRINT.md).
> Escopo: proposta de experiência futura. Não representa confirmação de que as funções já estejam implementadas.

## 1. Princípios da experiência

O EduConect deve parecer um produto jovem, universitário e confiável: social sem ser infantil, tecnológico sem ser complicado, funcional sem parecer um sistema burocrático.

### Princípios obrigatórios
1. **Mobile-first de verdade:** a experiência principal deve funcionar confortavelmente com uma mão.
2. **Valor imediato:** ao abrir o app, o estudante entende o que está acontecendo hoje e encontra conteúdo relevante.
3. **Personalização útil:** universidade, campus, curso, período, disciplinas e interesses melhoram recomendações, mas o usuário controla o que compartilha.
4. **Integração entre módulos:** eventos, editais, disciplinas, grupos e lembretes se conectam sem duplicar cadastros.
5. **Baixa fricção:** ações frequentes em poucos toques; formulários longos divididos em etapas.
6. **Transparência:** conteúdo oficial, publicidade, opinião, publicação de estudante e recomendação algorítmica devem ser identificáveis.
7. **Acessibilidade:** contraste adequado, fontes ajustáveis, leitores de tela, navegação por teclado e movimento reduzido.
8. **Confiança e segurança:** privacidade por padrão, denúncia simples, bloqueio, moderação e controles claros.
9. **Desempenho:** carregamento progressivo, cache responsável, paginação e estados offline.
10. **Identidade própria:** design system consistente; evitar aparência de template genérico.

## 2. Arquitetura global

### Barra principal recomendada
1. **Início** — conteúdo social, Vibes e notícias.
2. **Campus** — serviços e informações locais.
3. **Estudar** — jornada acadêmica e produtividade.
4. **Conectar** — pessoas, comunidades e mensagens.
5. **Oportunidades** — carreira, bolsas, projetos e mercado.

### Elementos globais
- **Busca global:** pesquisa por pessoas, posts, comunidades, disciplinas, eventos, editais, serviços e oportunidades.
- **Notificações:** central unificada, com filtros e preferências.
- **Mensagens:** atalho persistente com contador de não lidas.
- **Edu IA:** assistente acessível de qualquer tela, sem bloquear a navegação.
- **Perfil/avatar:** acesso a perfil, configurações, privacidade e conta.
- **Seletor de contexto:** universidade/campus atual, quando o usuário tiver mais de um vínculo ou visitar outro campus.

### Regra de navegação
A barra principal permanece estável. Páginas de detalhe abrem dentro do módulo de origem, preservando contexto e retorno. Ações globais não devem criar abas duplicadas. Deep links precisam abrir a tela correta mesmo se o app for iniciado por link externo.

## 3. Aba 1 — INÍCIO

### Objetivo
Ser a praça digital do estudante: mostrar o que importa, permitir expressão e descoberta, e conectar conteúdo a ações reais.

### Sequência da tela principal
1. Cabeçalho compacto: marca EduConect, contexto da universidade/campus e avatar.
2. Busca global com placeholder contextual.
3. Faixa de Vibes/Stories: criar Vibe, visualizar pessoas e comunidades.
4. Composer: "O que está acontecendo na universidade?".
5. Seletor de feeds: Para você, Seguindo, Minha universidade, Meu curso e Comunidades.
6. Destaques contextuais: evento próximo, edital com prazo ou aviso oficial — limitados e não intrusivos.
7. Feed de publicações.
8. Paginação/infinite scroll com carregamento progressivo.

### Subtelas e funções
- **Criar publicação:** texto, foto, vídeo, documento/link, enquete, evento e pergunta. Pré-visualização, audiência, comunidade associada, acessibilidade/alt text e confirmação de publicação.
- **Vibes:** conteúdo rápido com duração de 24h, controles de audiência, silenciar, denunciar e excluir.
- **Detalhe da publicação:** conteúdo completo, autor, contexto, comentários, respostas, reações, salvar, compartilhar, denunciar e editar/excluir quando autorizado.
- **Comentários:** lista paginada, respostas, edição/exclusão próprias, denúncia, ordenação e estado vazio.
- **Salvos:** coleções pessoais por assunto, busca e remoção.
- **Descobrir:** assuntos em alta, comunidades, pessoas e conteúdo recomendado.

### Card padrão de publicação
- Avatar, nome, vínculo acadêmico opcional, selo verificado quando aplicável, tempo e menu.
- Texto com expansão, mídia responsiva e links seguros.
- Contexto (curso, comunidade, campus) quando relevante.
- Ações: reagir, comentar, compartilhar e salvar.
- Contadores consistentes e acessíveis.

### Regras de experiência
- Oferecer modo cronológico além do recomendado.
- Explicar de forma discreta por que algo foi recomendado.
- Nunca confundir post patrocinado com conteúdo orgânico.
- Não exibir contadores fictícios nem confirmar ação antes da resposta do servidor.
- Proteger contra toques duplicados, uploads repetidos e comentários perdidos.
- Preservar rascunhos em falhas de rede.

### Estados necessários
Skeleton, primeira visita, feed vazio, sem conexão, falha recuperável, fim do feed, post removido, perfil privado e conteúdo indisponível.

### Integrações
Vibes/Feed ↔ Comunidades ↔ Mensagens ↔ Eventos ↔ Notícias ↔ Notificações ↔ Salvos.

## 4. Aba 2 — CAMPUS

### Objetivo
Ser o guia prático da universidade, com informação confiável e contextualizada por instituição e campus.

### Sequência da home
1. Cabeçalho com universidade e campus selecionado.
2. Busca "O que você procura no campus?".
3. Cartão de situação do dia: avisos oficiais, horário especial ou interrupções.
4. Atalhos configuráveis: RU, mapa, biblioteca, transporte, eventos e editais.
5. Agenda de hoje/próximos dias.
6. Serviços mais acessados.
7. Diretório e contatos oficiais.

### Subabas

#### 4.1 Visão geral
Resumo de serviços, avisos, eventos e atalhos. O estudante pode personalizar atalhos e ocultar módulos que não usa.

#### 4.2 Mapa
- Mapa interativo por campus.
- Busca por bloco, sala, laboratório, coordenação, biblioteca, RU e acessibilidade.
- Rotas a pé entre pontos, distância e tempo estimado quando houver dados confiáveis.
- Camadas: acessibilidade, alimentação, estudo, saúde, administração e esporte.
- Ficha de local com horário, contato, localização e última atualização.
- Reportar ponto incorreto.

#### 4.3 Restaurante Universitário
- Cardápio por dia e refeição.
- Horário, regras de acesso e informações oficiais.
- Indicador de movimento/fila somente se houver fonte e horário de atualização.
- Avaliação/relato colaborativo com validade temporal, sem apresentar estimativa como dado oficial.
- Alertas de alteração de funcionamento.
- Histórico de cardápios, alergênicos quando fornecidos pela instituição e acessibilidade.

#### 4.4 Biblioteca
- Horários, endereço e regras.
- Busca de acervo quando houver integração.
- Salas e espaços de estudo; disponibilidade apenas se a fonte suportar.
- Reservas, se houver sistema oficial integrado.
- Favoritos e lembretes de devolução apenas se houver dados autorizados.

#### 4.5 Transporte
- Linhas, horários, pontos e rotas.
- Avisos de interrupção.
- Favoritar linhas e pontos.
- Tempo real apenas com fonte de localização confiável; caso contrário, indicar horário publicado.

#### 4.6 Eventos
- Lista e calendário.
- Filtros por área, data, campus, modalidade e público.
- Detalhe: organizador, local, data, acessibilidade, inscrição e contato.
- Adicionar ao calendário, lembrete e compartilhar.
- Presença/inscrição só quando o organizador oferecer esse fluxo.

#### 4.7 Editais e bolsas
- Busca por modalidade, prazo, público, curso e instituição.
- Página detalhada com requisitos, documentos, etapas, fonte oficial e link de inscrição.
- Indicador de prazo e lembrete.
- Salvar e compartilhar.
- Não afirmar elegibilidade sem cruzar requisitos explícitos e dados confirmados.

#### 4.8 Diretório
Categorias configuráveis: coordenações, laboratórios, assistência estudantil, esporte/atléticas, pesquisa, extensão e serviços.
Cada entrada deve ter nome, descrição, localização, horário, contato, responsável institucional e data de atualização.

### Estados e confiança
Dados sem atualização devem exibir data e aviso. Informação colaborativa deve ser identificada como tal. Conteúdo oficial deve exibir origem e responsável.

## 5. Aba 3 — ESTUDAR

### Objetivo
Ser o centro de organização acadêmica: transformar grade, disciplinas, prazos e materiais em uma visão clara da trajetória do estudante.

### Sequência da home
1. Cabeçalho do curso, universidade e período atual.
2. Resumo do semestre: disciplinas, progresso e próximos prazos.
3. Agenda de hoje e da semana.
4. Cards das disciplinas em andamento.
5. Pendências prioritárias.
6. Acesso à grade curricular, histórico e cursos extras.
7. Ação rápida para adicionar tarefa, prova, nota ou material.

### Subabas
- **Visão geral:** resumo de semestre, alertas e próximos compromissos.
- **Minha grade:** matriz curricular por período, obrigatórias/eletivas, carga horária, créditos e situação.
- **Disciplinas:** lista por semestre e status (em curso, concluída, trancada, reprovada, planejada).
- **Cronograma:** calendário e tarefas vinculadas a disciplinas, eventos e editais.
- **Notas e frequência:** avaliações, pesos, notas, faltas e simulador de média, respeitando regras configuradas.
- **Materiais:** arquivos, links, referências e pastas por disciplina.
- **Caderno:** anotações pessoais, organização por aula e pesquisa.
- **Cursos extras:** cursos, certificados, horas complementares e progresso.
- **Histórico:** semestres anteriores e exportação de relatórios.

### Página de disciplina
1. Cabeçalho com nome, código, docente, período e status.
2. Resumo: próxima aula, próxima entrega e desempenho.
3. Abas internas: Painel, Estudos, Materiais, Caderno, Biblioteca e Turma.
4. Plano de ensino e ementa.
5. Conteúdos/checklists.
6. Notas, avaliações e frequência.
7. Links para comunidade e conversa da turma.

### Cadastro/importação
- Importação CSV com modelo documentado e pré-visualização antes de salvar.
- Mapeamento de colunas, validação de campos e relatório de erros.
- Campos: código, nome, período, natureza, carga horária, créditos, docente, pré-requisitos, equivalências e situação.
- Dados pessoais como notas e frequência devem ser importados apenas com consentimento e confirmação.
- Manter origem, data e possibilidade de corrigir importação.

### Regras
- Pré-requisitos e equivalências devem vir de fonte curricular oficial ou confirmação do estudante.
- Diferenciar créditos de carga horária com explicação.
- Simulador de média deve permitir configurar pesos e regra de aprovação; não presumir regra universal.
- Histórico não pode ser sobrescrito silenciosamente.
- Lembretes devem estar ligados ao calendário e às notificações.

## 6. Aba 4 — CONECTAR

### Objetivo
Facilitar relações reais entre estudantes, grupos, turmas e pessoas com interesses comuns.

### Sequência da home
1. Cabeçalho e busca de pessoas/grupos.
2. Atalhos: mensagens, minhas comunidades, descobrir e convites.
3. Convites pendentes e atividade dos grupos.
4. Recomendações de comunidades.
5. Pessoas sugeridas com explicação e controle de privacidade.
6. Lista de comunidades acompanhadas.

### Subaba Comunidades
- Descobrir por universidade, campus, curso, disciplina, interesse e tema.
- Categorias: curso, turma, disciplina, estudo, pesquisa, extensão, atlética, moradia e interesses.
- Página de comunidade: descrição, regras, moderadores, membros, mural, arquivos, agenda e chat.
- Participação aberta, por aprovação ou convite.
- Criar comunidade com nome, objetivo, categoria, visibilidade e regras.
- Ferramentas de moderação: remover conteúdo, restringir membros, denúncias e registro de ações.

### Subaba Pessoas
- Busca por nome, curso, campus, habilidades e interesses públicos.
- Perfil resumido com informações que a pessoa escolheu compartilhar.
- Seguir, deixar de seguir, solicitar conexão ou enviar mensagem conforme privacidade.
- Sugestões explicáveis; nunca inferir atributos sensíveis.

### Subaba Mensagens
- Caixa de entrada com filtros: Todas, Não lidas, Grupos e Arquivadas.
- Conversas fixadas e busca.
- Mensagem individual ou grupo.
- Texto, imagem, arquivo, áudio e compartilhamento de posts/eventos.
- Responder, reagir, editar/apagar quando permitido e marcar não lida.
- Recibos de envio/entrega/leitura com configuração de privacidade.
- Bloquear, denunciar, silenciar e sair de grupo.
- Estados de conexão, envio pendente, falha e reenvio sem duplicidade.

### Regras
- Mensagem privada nunca deve aparecer em busca pública.
- Comunidades privadas exigem autorização no backend.
- Controles de convite, bloqueio e denúncia devem ser acessíveis em poucos passos.

## 7. Aba 5 — OPORTUNIDADES

### Objetivo
Conectar estudantes a recursos, renda, experiência profissional e crescimento.

### Sequência da home
1. Busca global de oportunidades.
2. Destaques com prazos e relevância.
3. Filtros: bolsas, estágios, empregos, projetos, cursos, eventos profissionais e marketplace.
4. Recomendações com motivo.
5. Salvos e candidaturas/contatos acompanhados.

### Subaba Bolsas e editais
- Vagas/oportunidades com instituição, modalidade, prazo, requisitos e fonte.
- Detalhe completo e checklist de documentos.
- Lembretes e links oficiais.
- Status pessoal: interesse, preparando inscrição, enviado, resultado.

### Subaba Estágios e carreira
- Estágios, empregos júnior, trainee, iniciação científica, monitoria e extensão.
- Perfil de competências e currículo opcional.
- Filtros por área, modalidade, localidade, carga horária e prazo.
- Preparação de currículo e entrevista com Edu IA.
- Não prometer candidatura integrada quando o destino for site externo.

### Subaba Projetos
- Pesquisa, extensão, empresa júnior, voluntariado, hackathons e grupos.
- Página do projeto com objetivo, equipe, competências, prazo e contato.
- Inscrever interesse e compartilhar perfil quando autorizado.

### Subaba Marketplace
- Categorias: livros, materiais, eletrônicos, moradia, serviços e outros itens permitidos.
- Busca, filtros, preço, condição, campus e data.
- Página do anúncio com fotos, descrição, vendedor, reputação e contato.
- Criar/editar/pausar anúncio, favoritos, anúncios próprios e denúncias.
- Fluxo seguro de conversa e recomendações antifraude.
- Pagamentos e garantias só após desenho jurídico, financeiro e operacional; não presumir escrow.

### Regras
- Separar oportunidade verificada de anúncio publicado por usuário.
- Informar origem, data de publicação e prazo.
- Moderar fraude, spam e discriminação.
- Explicar recomendações e permitir ocultar categorias.

## 8. Edu IA — assistente transversal

O Edu IA não deve competir com as cinco abas; deve funcionar como copiloto contextual.

### Acesso
- Botão flutuante discreto.
- Tela completa para conversas longas.
- Atalhos contextuais nas telas: "resumir edital", "planejar estudo", "explicar conteúdo", "organizar tarefas".

### Capacidades propostas
- Tutor de disciplinas, resolução explicada e prática por questões.
- Resumo de materiais enviados, flashcards e revisão espaçada.
- Planejamento de estudos com calendário real do estudante.
- Explicação de editais e checklist de documentos.
- Ajuda para currículo, entrevista e projetos.
- Orientação sobre serviços do campus a partir de fontes cadastradas.

### Segurança e confiança
- Mostrar quando usa dados pessoais/contexto acadêmico.
- Permitir desligar contexto e apagar histórico.
- Citar arquivos/fontes quando a resposta se basear neles.
- Não inventar regras institucionais, notas, prazos ou disponibilidade.
- Pedir confirmação antes de criar tarefas, enviar mensagens ou alterar dados.
- Identificar conteúdo gerado por IA quando publicado.

## 9. Notificações e busca global

### Central de notificações
Categorias: social, mensagens, disciplinas, prazos, eventos, editais, campus e segurança.
- Prioridade configurável.
- Agrupamento para evitar excesso.
- Silenciar categorias e horários.
- Preferências por push, e-mail e dentro do app, quando disponíveis.
- Histórico, marcar como lida e abrir destino exato.

### Busca global
Resultados agrupados por Pessoas, Publicações, Comunidades, Disciplinas, Eventos, Editais, Serviços e Oportunidades.
- Sugestões recentes controláveis.
- Filtros por instituição/campus e período.
- Permissões aplicadas no backend.
- Nunca revelar conteúdo privado em resultado.

## 10. Perfil, configurações e segurança

### Perfil
- Foto, nome, biografia e vínculo acadêmico.
- Curso, campus e período configuráveis como públicos/privados.
- Interesses, competências, projetos, publicações e portfólio.
- Selos verificados com critérios claros.
- Seguidores, seguindo e atividade pública.
- Pré-visualização do perfil como outras pessoas o veem.

### Configurações
- Aparência: claro/escuro/sistema, contraste e tamanho de fonte.
- Notificações: categorias, canais e horários.
- Privacidade: perfil, mensagens, seguidores, posts e presença.
- Segurança: senha, sessões, dispositivos e autenticação adicional quando disponível.
- Dados: exportação, histórico e exclusão de conta.
- Acessibilidade e idioma.

## 11. Painel administrativo

Separar por escopo e papel:
- Superadmin da plataforma.
- Administrador institucional.
- Editor de conteúdo.
- Moderador.
- Operador de serviço (RU, biblioteca, eventos, diretório).

### Menu sugerido
1. Visão geral e indicadores.
2. Instituições e campus.
3. Usuários, papéis e selos.
4. Comunidades.
5. Feed e moderação.
6. Notícias e canais editoriais.
7. Editais e bolsas.
8. Eventos.
9. Diretório e mapa.
10. RU e serviços.
11. Marketplace e lojas.
12. Denúncias e recursos.
13. Feedback e suporte.
14. Auditoria e configurações.

Toda ação administrativa deve ter autorização no servidor, escopo institucional, confirmação quando destrutiva e trilha de auditoria.

## 12. Design system e direção visual

### Personalidade
Jovem, energética, inteligente, acolhedora, confiável e inclusiva.

### Direção
- Verde como cor de identidade, com escala de tons e contraste adequado.
- Fundos neutros e superfícies limpas; cor forte reservada a ações e estados.
- Tipografia moderna e legível.
- Cards compactos, bordas suaves, hierarquia clara e ícones consistentes.
- Animações rápidas e funcionais; respeitar preferência por movimento reduzido.
- Imagens e avatares com proporções consistentes.
- Dark mode com superfícies próprias, não simples inversão.

### Componentes reutilizáveis
App shell, barra inferior, cabeçalho, busca, card de post, card de evento, card de edital, card de disciplina, card de oportunidade, avatar, badge de verificação, menu de contexto, bottom sheet, modal, toast, skeleton, empty state, erro recuperável, uploader, seletor de mídia e calendário.

### Regras de responsividade
- Mobile: barra inferior, ações essenciais ao alcance do polegar.
- Tablet: navegação adaptativa e painéis laterais quando úteis.
- Desktop: sidebar, conteúdo central com largura controlada e painéis contextuais.
- Não esconder ações essenciais apenas em hover.

## 13. Jornadas integradas prioritárias

1. **Edital → tarefa:** abrir edital, salvar, criar checklist, adicionar prazo ao calendário e receber lembrete.
2. **Disciplina → comunidade:** abrir disciplina, encontrar turma, entrar no grupo e acessar materiais.
3. **Evento → comunidade:** descobrir evento, confirmar interesse, adicionar calendário e compartilhar.
4. **Post → mensagem:** compartilhar publicação em conversa privada.
5. **RU → campus:** consultar cardápio, ver horário, abrir mapa e encontrar rota.
6. **Estágio → perfil:** encontrar oportunidade, adaptar currículo com IA e acompanhar status.
7. **Material → estudo:** anexar PDF à disciplina, gerar resumo, criar flashcards e programar revisão.

## 14. Prioridade de execução

### P0 — Confiabilidade
Autenticação, onboarding, isolamento multi-instituição, feed, curtidas, comentários, chat, notificações, navegação e estados de erro.

### P1 — Experiência central
Nova arquitetura de navegação, design system, Início, Campus e Estudar com fluxos completos.

### P2 — Integração
Comunidades, oportunidades, eventos, editais, calendário e notificações cruzadas.

### P3 — Inteligência e escala
Edu IA contextual, pesquisa global, métricas, administração multi-institucional e recursos avançados.

## 15. Critérios de aceite para qualquer tela

Uma tela só é considerada pronta quando:
- Seu propósito e ação principal estão claros.
- Todas as funções visíveis têm ação real.
- Carregamento, vazio, erro, offline e sucesso foram desenhados.
- Permissões e RLS foram testadas.
- Funciona em mobile, tablet e desktop.
- Teclado, leitor de tela e contraste foram considerados.
- Não perde dados em falhas recuperáveis.
- Tem testes relevantes e documentação atualizada.
- O changelog registra decisão e arquivos afetados.

## 16. Decisões pendentes antes de redesenhar

- Aprovar ou ajustar os cinco destinos principais.
- Definir se Notícias será seção do Início, do Campus ou ambos por atalhos.
- Definir se Edu IA terá botão flutuante, aba própria ou ambos (recomendação: botão global + tela completa).
- Definir política de verificação de universidades e canais oficiais.
- Definir o que será público entre instituições e o que ficará restrito ao tenant.
- Validar prioridades com estudantes de diferentes cursos e campi.

---
**Próxima atividade:** desenhar visualmente cada tela e seus estados, começando pela aba Início/Feed; depois transformar os fluxos aprovados em tarefas técnicas pequenas e testáveis.
