# Evolução escalonada do EduConect

## Etapa atual: organização segura das cinco áreas
- [x] Centralizar as áreas e seus destinos em uma única definição de navegação.
- [x] Organizar Início (Feed/Notícias), Campus, Estudar, Conectar e Oportunidades, preservando links existentes.
- [x] Criar entrada de Oportunidades com acesso ao Mercado e aos Editais reais, sem dados simulados.
- [x] Validar títulos, abas internas e navegação em 390x844 e 1280x1800; notícias permanecem na seção após recarregar.
- [ ] Executar testes, conferir tipos e salvar a etapa validada.

## Limites da validação atual
- Navegação verificada na sessão autorizada existente; cadastro de uma conta nova não exercitado nesta etapa.
- Exclusão automática de conta não está instalada no ambiente; não aplicar a migration antiga que apaga metadados de arquivos sem verificar remoção física e retenção legal. Requer revisão do ciclo de exclusão, não um sucesso simulado.

## Próximos incrementos (não executados nesta etapa)
- Integrações de eventos, editais e conteúdo editorial no Feed, com controles de relevância e privacidade.
- Revisão funcional e de segurança por módulo antes do lançamento; não há certificação de prontidão geral.
- Tree Notes: depende de escopo e código de origem confirmados pelo usuário; não criar substituto fictício.
- Retomar auditoria editorial em partes quando solicitado.
