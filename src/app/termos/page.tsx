import type { Metadata } from "next";
import { LayerReveal } from "@/components/ui/MotionPrimitives";

export const metadata: Metadata = {
  title: "Termos de Uso — Camila Souza",
  description:
    "Termos de uso do site e política de cancelamento/remarcação de agendamentos de Camila Souza.",
};

export default function TermosPage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto w-full max-w-3xl px-6 py-20">
        <LayerReveal>
          <div className="space-y-12 font-body text-forest-800">
            {/* Header */}
            <div className="text-center">
              <p className="text-sm uppercase tracking-[0.2em] text-sage-600">
                Legal
              </p>
              <h1 className="mt-4 font-display text-4xl leading-tight">
                Termos de Uso
              </h1>
              <p className="mt-4 text-sm text-forest-800/70">
                Última atualização: agosto de 2026
              </p>
            </div>

            {/* Introduction */}
            <div className="border-t border-sand-200 pt-8">
              <p className="leading-relaxed text-forest-800/80">
                Ao agendar um atendimento via este site, você concorda com os termos a seguir.
                Leia atentamente. Se não concordar, favor agendar diretamente pelo WhatsApp.
              </p>
            </div>

            {/* Acceptance of Terms */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                1. Aceitação dos Termos
              </h2>
              <p className="leading-relaxed text-forest-800/80">
                O uso deste site e a realização de agendamentos por ele implica na sua aceitação
                integral destes Termos de Uso, da Política de Privacidade e da Política de
                Cancelamento/Remarcação descrita abaixo. Se discordar de qualquer ponto, não use
                o site.
              </p>
            </div>

            {/* Service & Responsibility */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                2. Descrição do Serviço
              </h2>
              <p className="leading-relaxed text-forest-800/80">
                Este site é uma plataforma de agendamento de atendimentos estéticos presenciais
                (em clínica em São José dos Campos ou Home Spa em Jacareí/SJC). Camila Souza é
                especialista em Método Renata França e oferece serviços de:
              </p>
              <ul className="space-y-2 ml-6 list-disc text-forest-800/80 leading-relaxed">
                <li>Drenagem Linfática</li>
                <li>Miracle Touch &amp; Miracle Face</li>
                <li>Modeladora, Relaxante</li>
                <li>Pré e Pós-Operatório</li>
                <li>Home Spa (atendimento em sua casa)</li>
              </ul>
              <p className="mt-4 leading-relaxed text-forest-800/80">
                <strong>Você assume</strong> a responsabilidade de verificar se os serviços são
                apropriados para seu caso. Em caso de dúvidas sobre contraindicações ou restrições,
                fale com Camila <strong>antes do atendimento</strong> pelo WhatsApp.
              </p>
            </div>

            {/* Scheduling & Confirmation */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                3. Agendamento &amp; Confirmação
              </h2>
              <p className="leading-relaxed text-forest-800/80">
                Ao enviar o formulário de agendamento, você está <strong>solicitando</strong> um
                horário. A solicitação é enviada a Camila e precisa ser confirmada pelo WhatsApp
                (você receberá um link para falar direto com ela).
              </p>
              <p className="mt-3 leading-relaxed text-forest-800/80">
                O agendamento é <strong>confirmado apenas quando Camila responder no WhatsApp</strong>.
                Se não receber resposta em até 24h, recomendamos enviar uma mensagem direto.
              </p>
              <p className="mt-3 text-sm text-forest-800/70">
                <strong>WhatsApp:</strong> (12) 98857-8076
              </p>
            </div>

            {/* Cancellation & Rescheduling */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                4. Cancelamento &amp; Remarcação
              </h2>

              <div className="bg-sage-600/10 border border-sage-600/30 rounded-lg p-6 space-y-4">
                <div>
                  <h3 className="font-semibold text-forest-800 mb-2">
                    Cancelamento: até 72 horas antes
                  </h3>
                  <p className="text-forest-800/80">
                    Você pode <strong>cancelar gratuitamente</strong> se avisar até <strong>72 horas antes</strong>{" "}
                    do horário marcado. Cancelamentos feitos com menos de 72 horas podem ser
                    cobrados conforme a legislação de proteção ao consumidor.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-forest-800 mb-2">
                    Remarcação: até 48 horas antes
                  </h3>
                  <p className="text-forest-800/80">
                    Você pode <strong>remarcar uma vez</strong> se avisar até <strong>48 horas antes</strong>.
                    Remarcações com menos de 48 horas podem não ser possíveis dependendo da disponibilidade.
                    Você pode remarcar para outra data dentro de <strong>30 dias</strong> da data original.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-forest-800 mb-2">
                    Ausência (no-show)
                  </h3>
                  <p className="text-forest-800/80">
                    Se você não compareceu e não avisou com pelo menos 24h de antecedência, o
                    agendamento será marcado como &quot;não compareceu&quot; (no-show). Não há reembolso.
                  </p>
                </div>
              </div>

              <p className="mt-4 leading-relaxed text-forest-800/80">
                Para cancelar ou remarcar, clique no link de gestão que recebeu na confirmação
                do agendamento, ou avise direto pelo WhatsApp.
              </p>
            </div>

            {/* Payment & No-Show */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                5. Pagamento &amp; Condições de Exclusão
              </h2>
              <p className="leading-relaxed text-forest-800/80">
                <strong>Pagamento:</strong> É feito diretamente com Camila no dia do atendimento
                ou conforme combinado. Este site não processa pagamentos.
              </p>
              <p className="mt-3 leading-relaxed text-forest-800/80">
                <strong>Exclusão de Responsabilidade:</strong> Camila pode cancelar um agendamento
                confirmado se:
              </p>
              <ul className="space-y-2 ml-6 list-disc text-forest-800/80 leading-relaxed">
                <li>
                  Você não fornecer informações de saúde críticas (alergias, contraindicações)
                  que impossibilitem o atendimento;
                </li>
                <li>Você chegar mais de 15 minutos atrasado;</li>
                <li>Comportamento desrespeitoso ou agressivo durante o atendimento;</li>
                <li>Força maior (emergência, indisponibilidade súbita).</li>
              </ul>
            </div>

            {/* User Conduct */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                6. Seu Comportamento
              </h2>
              <p className="leading-relaxed text-forest-800/80">
                Você concorda em:
              </p>
              <ul className="space-y-2 ml-6 list-disc text-forest-800/80 leading-relaxed">
                <li>Fornecer dados precisos e verdadeiros no formulário</li>
                <li>Não usar o site para spam, fraude ou fins ilegais</li>
                <li>Respeitar Camila e o espaço de atendimento</li>
                <li>
                  Avisar com antecedência sobre informações médicas/de saúde relevantes (alergias,
                  gestação, cirurgias recentes, medicações)
                </li>
              </ul>
              <p className="mt-3 leading-relaxed text-forest-800/80">
                <strong>Não inclua informações de saúde no formulário de agendamento</strong> — fale
                direto com Camila pelo WhatsApp.
              </p>
            </div>

            {/* Liability */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                7. Limitação de Responsabilidade
              </h2>
              <p className="leading-relaxed text-forest-800/80">
                Este site é fornecido &quot;como está&quot;. Não há garantia de disponibilidade 100% do
                servidor, segurança perfeita ou que o site funcionará sem erros. Camila não é
                responsável por:
              </p>
              <ul className="space-y-2 ml-6 list-disc text-forest-800/80 leading-relaxed">
                <li>Interrupções ou indisponibilidade do site</li>
                <li>Perda de dados durante navegação</li>
                <li>Reações alérgicas ou efeitos colaterais inesperados dos serviços</li>
                <li>Danos indiretos ou consequentes</li>
              </ul>
              <p className="mt-3 leading-relaxed text-forest-800/80">
                <strong>Você usa o site e agendas os serviços por sua conta e risco.</strong>
              </p>
            </div>

            {/* Privacy & Data */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                8. Privacidade &amp; Dados Pessoais
              </h2>
              <p className="leading-relaxed text-forest-800/80">
                Seus dados são protegidos conforme a LGPD. Leia a{" "}
                <a
                  href="/privacidade"
                  className="text-sage-600 hover:text-forest-800 underline"
                >
                  Política de Privacidade
                </a>
                {" "}para detalhes.
              </p>
            </div>

            {/* Third-Party Links */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                9. Links Externos
              </h2>
              <p className="leading-relaxed text-forest-800/80">
                Este site pode conter links para Instagram, WhatsApp ou outros sites. Camila não
                é responsável por terceiros. Leia os termos deles se usar.
              </p>
            </div>

            {/* Changes to Terms */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl leading-tight">
                10. Mudanças nos Termos
              </h2>
              <p className="leading-relaxed text-forest-800/80">
                Camila pode atualizar estes Termos a qualquer momento. Mudanças são efetivas
                imediatamente após publicação aqui. Seu uso continuado significa aceitação.
              </p>
            </div>

            {/* Contact */}
            <div className="space-y-4 rounded-lg border border-sand-200 bg-cream-50/50 p-6">
              <h2 className="font-display text-2xl leading-tight">
                Dúvidas?
              </h2>
              <p className="leading-relaxed text-forest-800/80">
                <strong>WhatsApp:</strong>{" "}
                <a
                  href="https://wa.me/5512988578076?text=Olá Camila, tenho uma dúvida sobre agendamento"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sage-600 hover:text-forest-800 underline"
                >
                  (12) 98857-8076
                </a>
              </p>
              <p className="leading-relaxed text-forest-800/80">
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
