import { ArrowLeft, FileText, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

const updatedAt = "27 de dezembro de 2026";

export default function Legal() {
  return (
    <main className="min-h-[100dvh] bg-background px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-8">
        <Link to="/auth" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" /> Voltar ao acesso
        </Link>
        <header className="space-y-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><ShieldCheck className="h-6 w-6" /></div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Transparência e confiança</p>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Privacidade e regras de uso</h1>
          <p className="text-sm text-muted-foreground">Versão 1.0 · Atualizado em {updatedAt}</p>
          <p className="text-sm leading-7 text-muted-foreground">Este documento apresenta, em linguagem direta, as regras e práticas gerais do EduConect. Deve ser revisado pelo responsável pelo serviço e ajustado aos fluxos reais de dados antes da abertura pública da plataforma.</p>
        </header>
        <section id="terms" className="scroll-mt-6 space-y-4 rounded-3xl border border-border bg-card p-5 sm:p-7">
          <div className="flex items-center gap-3"><FileText className="h-5 w-5 text-primary" /><h2 className="text-xl font-bold">Termos de Uso</h2></div>
          <div className="space-y-4 text-sm leading-7 text-muted-foreground">
            <p><strong className="text-foreground">1. Sobre o serviço.</strong> O EduConect é um ambiente digital de apoio à vida universitária, com recursos de interação, comunidades, mensagens, conteúdo acadêmico e marketplace entre usuários.</p>
            <p><strong className="text-foreground">2. Cadastro e responsabilidade.</strong> Você deve fornecer informações verdadeiras, manter suas credenciais em sigilo e utilizar apenas os recursos aos quais tenha autorização. A conta é pessoal e não deve ser compartilhada.</p>
            <p><strong className="text-foreground">3. Conduta.</strong> Não é permitido publicar conteúdo ilegal, discriminatório, ameaçador, fraudulento, que viole direitos de terceiros, exponha dados pessoais sem autorização ou comprometa a segurança da plataforma.</p>
            <p><strong className="text-foreground">4. Conteúdo e interações.</strong> Você é responsável pelo conteúdo que publica e pelas negociações que realiza com outros usuários. O EduConect não deve ser tratado como intermediador financeiro nem garante a qualidade, entrega ou legitimidade de ofertas feitas por terceiros.</p>
            <p><strong className="text-foreground">5. Moderação e segurança.</strong> Conteúdos e contas podem ser analisados diante de denúncias, riscos à comunidade ou obrigações legais. Medidas de moderação devem ser proporcionais e respeitar os direitos dos usuários.</p>
            <p><strong className="text-foreground">6. Disponibilidade.</strong> Recursos podem ser atualizados, suspensos ou descontinuados para manutenção, segurança ou evolução do serviço. Mudanças relevantes nestes termos devem ser comunicadas e, quando necessário, submetidas a novo aceite.</p>
            <p><strong className="text-foreground">7. Contato.</strong> Dúvidas ou solicitações sobre estes termos devem ser encaminhadas pelos canais oficiais de suporte disponibilizados dentro da plataforma.</p>
          </div>
        </section>
        <section id="privacy" className="scroll-mt-6 space-y-4 rounded-3xl border border-border bg-card p-5 sm:p-7">
          <div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-primary" /><h2 className="text-xl font-bold">Política de Privacidade</h2></div>
          <div className="space-y-4 text-sm leading-7 text-muted-foreground">
            <p><strong className="text-foreground">1. Dados tratados.</strong> Conforme os recursos utilizados, a plataforma pode tratar dados de cadastro e perfil, vínculo universitário, publicações, mensagens, interações, anúncios, preferências e registros técnicos de segurança.</p>
            <p><strong className="text-foreground">2. Finalidades.</strong> Os dados são utilizados para criar e manter contas, oferecer funcionalidades acadêmicas e sociais, personalizar a experiência, proteger a comunidade, prevenir abusos e cumprir obrigações legais.</p>
            <p><strong className="text-foreground">3. Compartilhamento.</strong> Dados podem ser processados por fornecedores de infraestrutura e serviços necessários à operação, sob medidas contratuais e técnicas adequadas. Informações de perfil e conteúdo podem ficar visíveis a outros usuários conforme as configurações e o funcionamento de cada recurso.</p>
            <p><strong className="text-foreground">4. Segurança e retenção.</strong> São adotadas medidas técnicas e organizacionais compatíveis com o serviço. Nenhum sistema é isento de riscos. Os dados são mantidos pelo período necessário às finalidades informadas, obrigações legais e exercício regular de direitos.</p>
            <p><strong className="text-foreground">5. Direitos do titular.</strong> Nos termos da LGPD, você pode solicitar confirmação e acesso, correção, informações sobre tratamento e compartilhamento, anonimização, bloqueio ou eliminação quando cabível, portabilidade nos termos da regulamentação e revogação do consentimento quando essa for a base legal.</p>
            <p><strong className="text-foreground">6. Crianças e adolescentes.</strong> O serviço é direcionado à comunidade universitária. Situações envolvendo dados de crianças e adolescentes exigem avaliação específica e observância do melhor interesse, conforme a legislação aplicável.</p>
            <p><strong className="text-foreground">7. Atualizações.</strong> Esta política pode ser atualizada para refletir mudanças no serviço ou na legislação. Alterações relevantes serão informadas aos usuários.</p>
            <p><strong className="text-foreground">8. Solicitações.</strong> Utilize o canal de suporte da plataforma para exercer seus direitos ou esclarecer dúvidas sobre privacidade. O responsável pelo tratamento e um canal específico de contato devem ser identificados antes do lançamento público.</p>
          </div>
        </section>
        <footer className="border-t border-border pt-5 text-xs leading-6 text-muted-foreground">
          Documento inicial de produto. Esta versão não substitui revisão jurídica e de segurança nem comprova conformidade integral com a LGPD. Antes do lançamento, identificar formalmente o controlador, canal do titular/encarregado quando aplicável, fornecedores, bases legais, prazos de retenção e fluxos reais de exclusão e atendimento.
        </footer>
      </div>
    </main>
  );
}
