import type { Metadata } from "next";
import Link from "next/link";
import { getServices } from "@/lib/supabase/queries";
import ArchDivider from "@/components/ui/ArchDivider";
import SpotlightCard from "@/components/ui/SpotlightCard";
import SectionNumeral from "@/components/ui/SectionNumeral";
import FaqAccordion from "@/components/ui/FaqAccordion";
import { LayerReveal, StaggerGroup } from "@/components/ui/MotionPrimitives";

export const metadata: Metadata = {
  title: "Serviços — Camila Souza",
  description:
    "Conheça os serviços oferecidos por Camila Souza, especialista em Método Renata França e pré e pós-operatório estético.",
};

const FAQ_ITEMS = [
  {
    question:
      "Qual é a diferença do Método Renata França para as massagens convencionais?",
    answer:
      "O método utiliza pressão firme, ritmos acelerados e manobras exclusivas que atuam de forma mais profunda no organismo, trazendo resultados incríveis.",
  },
  {
    question: "O que é o Miracle Touch?",
    answer:
      "É a técnica de massagem que une os movimentos da drenagem linfática e da massagem modeladora em uma única sessão, diminuindo medidas e o inchaço de forma imediata, fazendo uma lipoescultura manual. Essa é a massagem mais procurada no método e é reconhecida mundialmente.",
  },
  {
    question: "Preciso de quantas sessões para ver resultado?",
    answer:
      "Muitas clientes já percebem melhora visível já na 1ª sessão. Para resultados duradouros, recomendamos um protocolo contínuo — a Camila avalia individualmente e indica a frequência ideal para cada caso.",
  },
  {
    question: "O Home Spa tem o mesmo resultado que a clínica?",
    answer:
      "Sim. A Camila leva todo o material necessário para transformar sua casa em um verdadeiro Spa. O atendimento e o resultado são idênticos, só que com mais conforto e privacidade.",
  },
  {
    question: "A massagem do Método Renata França dói?",
    answer:
      "Não. O Método Renata França é uma técnica totalmente manual, que usa movimentos rítmicos e pressão firme — mas é firmeza com delicadeza.",
  },
  {
    question: "Posso fazer drenagem após cirurgia?",
    answer:
      "Sim — e é altamente recomendado. A Camila é especialista em pós-operatório, e o acompanhamento com drenagem linfática específica acelera a recuperação, reduz o inchaço e melhora o resultado final da cirurgia.",
  },
  {
    question: "A modeladora do Método Renata França emagrece?",
    answer:
      "Não — na verdade, nenhuma técnica emagrece. O que a modeladora do método RF faz é modelar os adipócitos (gordurinhas), ou seja, mover a gordura para os lugares certos, dando mais contorno ao corpo. Mas é real a sensação de ter emagrecido, pois faz diferença nas roupas e visualmente, mesmo sem eliminar células de gordura.",
  },
  {
    question:
      "Qual é a diferença da drenagem do Método Renata França para a drenagem convencional?",
    answer:
      "O Método Renata França tem manobras exclusivas, mais firmes e rítmicas, com bombeamentos precisos do sistema linfático, além de entregar resultados desde a 1ª sessão. Já a drenagem convencional tem toque mais suave, lento, com efeitos sutis e graduais.",
  },
  {
    question: "O resultado aparece imediatamente?",
    answer:
      "Sim. Uma das principais marcas registradas da técnica é a redução visível de inchaço e medidas logo após o término da primeira sessão — por isso é comum notar o corpo mais leve, menos edemaciado e com formas mais definidas logo ao se levantar da maca.",
  },
  {
    question: "Precisa beber água depois da sessão?",
    answer:
      "Sim. A hidratação ajuda o organismo a processar o estímulo e potencializa a eliminação de toxinas.",
  },
  {
    question: "Quais são as contraindicações?",
    answer:
      "Não é recomendado fazer massagem em casos de febre, processos infecciosos, inflamações agudas ou trombose recente sem liberação médica.",
  },
  {
    question:
      "A massagem do Método Renata França requer uso de manta ou outros tipos de aparelhos?",
    answer:
      'Não! O Método Renata França é feito de forma totalmente manual — não é usado nenhum tipo de aparelho para chegar no resultado que todo mundo ama. A única "manta" usada durante a massagem é para aquecer (manta térmica), trazendo mais conforto para as clientes.',
  },
  {
    question: "Quanto tempo dura o efeito do corpo desinchado pós-massagem?",
    answer:
      "O resultado depende do estilo de vida de cada cliente e da alimentação — há alimentos, bebidas e remédios que influenciam a eficácia do resultado. Quanto mais saudável for o estilo de vida, melhor e maior serão os efeitos, podendo durar em torno de 72h ou mais, dependendo do estilo de vida e dos hábitos.",
  },
  {
    question:
      "Qual a diferença entre a drenagem linfática e a massagem modeladora?",
    answer:
      "A drenagem linfática usa pressões e bombeamentos para eliminar o excesso de líquidos e toxinas, reduzindo o inchaço. A massagem modeladora emprega movimentos vigorosos e rápidos para reorganizar as células de gordura e remodelar o corpo.",
  },
  {
    question: "Pode fazer massagem estando menstruada?",
    answer:
      "Pode sim — ajuda muito com as questões de inchaço e desconforto abdominal desse período. A única ressalva é que pode aumentar um pouco o fluxo menstrual, mas nada demais. Na verdade, fazer massagem nesses dias só traz alívio.",
  },
];

export default async function ServicosPage() {
  const services = await getServices();

  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto w-full max-w-6xl px-6 py-16 text-center">
        <LayerReveal>
          <p className="font-body text-sm uppercase tracking-[0.2em] font-semibold text-forest-800">
            Serviços
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-forest-800">
            Conheça nossos serviços
          </h1>
          <p className="mx-auto mt-6 max-w-2xl font-body text-base text-forest-800">
            Cada experiência é cuidadosamente pensada para unir técnica,
            acolhimento e resultados. Encontre o cuidado que mais combina com
            seus objetivos de beleza e bem-estar.
          </p>
        </LayerReveal>
      </section>

      <ArchDivider className="mx-auto max-w-4xl px-6" />

      <section className="mx-auto w-full max-w-6xl px-6 py-16">
        <StaggerGroup className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <Link key={service.id} href={`/servicos/${service.slug}`}>
              <SpotlightCard className="group h-full rounded-t-[2rem] border border-sand-200 bg-cream-50 p-8 transition-all hover:border-sage-600 hover:shadow-lg">
                <h3 className="font-display text-xl text-forest-800">
                  {service.name}
                </h3>

                {service.description && (
                  <p className="mt-3 font-body text-base text-forest-800 line-clamp-3">
                    {service.description}
                  </p>
                )}

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 font-body text-sm text-forest-800">
                    <span>⏱</span>
                    <span>{service.duration_min} minutos</span>
                  </div>

                  {service.allows_home_spa && (
                    <div className="flex items-center gap-2 font-body text-sm text-forest-800">
                      <span>🏠</span>
                      <span>Disponível em Home Spa</span>
                    </div>
                  )}
                </div>

                {service.indications && service.indications.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-sand-200/50">
                    <p className="text-sm font-body text-forest-800 uppercase tracking-widest font-semibold">
                      Indicações
                    </p>
                    <ul className="mt-2 space-y-1">
                      {service.indications.slice(0, 2).map((indication) => (
                        <li
                          key={indication}
                          className="text-sm font-body text-forest-800"
                        >
                          • {indication}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-6 inline-block font-body text-base font-semibold text-forest-800">
                  Ver detalhes →
                </div>
              </SpotlightCard>
            </Link>
          ))}
        </StaggerGroup>
      </section>

      <ArchDivider className="mx-auto max-w-4xl px-6" />

      <section id="duvidas" className="mx-auto w-full max-w-3xl px-6 py-16">
        <LayerReveal className="text-center">
          <SectionNumeral n={2} label="Dúvidas frequentes" />
          <h2 className="mt-4 font-display text-3xl leading-tight text-forest-800">
            Perguntas frequentes
          </h2>
          <p className="mt-6 font-body text-base text-forest-800">
            Tudo o que você precisa saber sobre o Método Renata França, o
            Miracle Touch e o Home Spa antes de agendar sua sessão.
          </p>
        </LayerReveal>

        <div className="mt-12">
          <FaqAccordion items={FAQ_ITEMS} />
        </div>
      </section>
    </main>
  );
}
