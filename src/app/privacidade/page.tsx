import type { Metadata } from "next";
import { LayerReveal } from "@/components/ui/MotionPrimitives";

export const metadata: Metadata = {
  title: "Política de Privacidade — Camila Souza",
  description:
    "Política de privacidade e tratamento de dados pessoais de Camila Souza, especialista em Método Renata França.",
};

export default function PrivacidadePage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto w-full max-w-3xl px-6 py-20">
        <LayerReveal>
          <div className="space-y-12 font-body text-forest-800">
            {/* Header */}
            <div className="text-center">
              <p className="text-sm uppercase tracking-[0.2em] text-sage-600">
                Privacidade
              </p>
              <h1 className="mt-4 font-display text-4xl leading-tight">
                Política de Privacidade
              </h1>
              <p className="mt-4 text-sm text-forest-800/90">
                Última atualização: agosto de 2026
              </p>
            </div>

            {/* Introduction */}
            <div className="border-t border-sand-200 pt-8">
              <p className="leading-relaxed text-forest-800/90">
                Camila Souza Estética, especialista em Método Renata França (&quot;nós&quot;, &quot;nosso&quot; ou
                &quot;nos&quot;), está comprometida com a proteção de seus dados pessoais em conformidade
                com a Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018).
              </p>
            </div>

            {/* What Data We Collect */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                O que coletamos
              </h2>
              <p className="leading-relaxed text-forest-800/90">
                Para agendar um atendimento (em clínica ou Home Spa), coletamos apenas:
              </p>
              <ul className="space-y-2 ml-6 list-disc text-forest-800/90 leading-relaxed">
                <li><strong>Nome completo</strong></li>
                <li><strong>Telefone (WhatsApp)</strong> — para confirmação de agendamento</li>
                <li><strong>E-mail (opcional)</strong> — para notificações</li>
                <li><strong>Endereço</strong> — somente se escolher Home Spa</li>
                <li><strong>Observações</strong> — sobre preferências ou restrições (não de saúde)</li>
              </ul>
              <p className="mt-4 text-sm text-forest-800/90 italic">
                ⚠️ <strong>O que NÃO coletamos:</strong> Informações de saúde, alergias, medicações
                ou histórico médico <strong>não são coletados via site</strong>. Você pode detalhar
                esses dados diretamente com Camila no WhatsApp quando solicitar.
              </p>
            </div>

            {/* How We Use Data */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                Como usamos seus dados
              </h2>
              <p className="leading-relaxed text-forest-800/90">
                Seus dados são usados <strong>exclusivamente para</strong>:
              </p>
              <ul className="space-y-2 ml-6 list-disc text-forest-800/90 leading-relaxed">
                <li>Criar e gerenciar seus agendamentos</li>
                <li>Confirmar horários e mudanças de data/hora</li>
                <li>Enviar lembretes de agendamento</li>
                <li>Sincronizar com Google Agenda (para controle interno)</li>
              </ul>
              <p className="mt-4 leading-relaxed text-forest-800/90">
                <strong>Nunca compartilhamos</strong> seus dados com terceiros, exceto quando
                necessário para operações técnicas: hospedagem (Vercel), banco de dados
                (Supabase), sincronização de agenda (Google Agenda) e verificação anti-robô no
                formulário de agendamento (Cloudflare Turnstile).
              </p>
            </div>

            {/* Image Consent */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                Fotos de Antes &amp; Depois
              </h2>
              <p className="leading-relaxed text-forest-800/90">
                Se você autorizar Camila a publicar fotos de antes e depois do seu atendimento
                (seção &quot;Resultados&quot; do site ou Instagram), será necessária uma assinatura de
                consentimento <strong>impressa e física</strong>. Este consentimento:
              </p>
              <ul className="space-y-2 ml-6 list-disc text-forest-800/90 leading-relaxed">
                <li>É um processo <strong>separado</strong> do agendamento online</li>
                <li>Deve ser assinado <strong>antes</strong> das fotos serem publicadas</li>
                <li>Permite que você revogue o consentimento a qualquer momento</li>
                <li>Pode incluir ou excluir seu nome, conforme sua preferência</li>
              </ul>
              <p className="mt-4 text-sm text-forest-800/90">
                Veja <code className="bg-sand-200/50 px-1">docs/termo-uso-imagem.md</code> para o
                modelo de termo que Camila usa.
              </p>
            </div>

            {/* LGPD Rights */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                Seus direitos (LGPD, Art. 18)
              </h2>
              <p className="leading-relaxed text-forest-800/90">
                Você tem direito a:
              </p>
              <ul className="space-y-2 ml-6 list-disc text-forest-800/90 leading-relaxed">
                <li><strong>Acessar</strong> seus dados coletados</li>
                <li><strong>Corrigir</strong> dados imprecisos</li>
                <li><strong>Deletar</strong> seus dados quando não mais necessários</li>
                <li><strong>Exportar</strong> seus dados em formato estruturado</li>
                <li><strong>Revogar</strong> seu consentimento a qualquer momento</li>
              </ul>
              <p className="mt-4 leading-relaxed text-forest-800/90">
                Para exercer qualquer desses direitos, <strong>fale direto com Camila</strong> pelo
                WhatsApp <code className="bg-sand-200/50 px-1">(12) 98857-8076</code> ou envie um
                e-mail.
              </p>
            </div>

            {/* Data Retention */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                Retenção de dados
              </h2>
              <p className="leading-relaxed text-forest-800/90">
                Mantemos seus dados enquanto você tiver agendamentos ativos ou pendentes. Após
                o cancelamento ou conclusão do último agendamento, os dados são mantidos por
                até <strong>12 meses</strong> (para histórico e recontato) e revisados
                periodicamente para exclusão, exceto quando a lei exigir prazo maior. Você
                pode solicitar a exclusão antecipada dos seus dados a qualquer momento pelos
                canais de contato abaixo.
              </p>
            </div>

            {/* Security */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                Segurança
              </h2>
              <p className="leading-relaxed text-forest-800/90">
                Seus dados são armazenados em servidor seguro (Supabase, hospedado na Amazon AWS)
                com criptografia em trânsito (HTTPS) e em repouso. Acessos são restritos e auditados.
                Apesar das medidas de segurança, nenhum sistema é 100% seguro — você usa por sua conta
                e risco.
              </p>
            </div>

            {/* Data Protection Officer */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                Encarregado de Dados (DPO)
              </h2>
              <p className="leading-relaxed text-forest-800/90">
                Camila Souza é a encarregada pelo tratamento de dados pessoais (LGPD, Art. 41) e
                o canal de contato abaixo é o ponto único para dúvidas, solicitações de direitos
                e eventual comunicação de incidente de segurança.
              </p>
            </div>

            {/* Contact */}
            <div className="space-y-4 rounded-lg border border-sand-200 bg-cream-50/50 p-6">
              <h2 className="font-display text-2xl leading-tight">
                Dúvidas ou Solicitações
              </h2>
              <p className="leading-relaxed text-forest-800/90">
                <strong>WhatsApp:</strong>{" "}
                <a
                  href="https://wa.me/5512988578076?text=Olá Camila, tenho uma dúvida sobre privacidade"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sage-600 hover:text-forest-800 underline"
                >
                  (12) 98857-8076
                </a>
              </p>
              <p className="leading-relaxed text-forest-800/90">
                <strong>Instagram:</strong>{" "}
                <a
                  href="https://www.instagram.com/camilapupila_renatafrancaa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sage-600 hover:text-forest-800 underline"
                >
                  @camilapupila_renatafrancaa
                </a>
              </p>
            </div>
          </div>
        </LayerReveal>
      </section>
    </main>
  );
}
