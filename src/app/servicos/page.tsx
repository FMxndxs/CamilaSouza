import type { Metadata } from "next";
import Link from "next/link";
import { getServices } from "@/lib/supabase/queries";
import ArchDivider from "@/components/ui/ArchDivider";
import SpotlightCard from "@/components/ui/SpotlightCard";
import { LayerReveal, StaggerGroup } from "@/components/ui/MotionPrimitives";

export const metadata: Metadata = {
  title: "Serviços — Camila Souza",
  description:
    "Conheça os serviços oferecidos por Camila Souza, especialista em Método Renata França e pré e pós-operatório estético.",
};

const OTHER_PROCEDURES = [
  {
    name: "Pós Operatório",
    category: null,
    description:
      "Protocolo de drenagem e cuidados específicos para recuperação pós-cirúrgica, respeitando as orientações médicas.",
  },
  {
    name: "Atendimento para gestante",
    category: null,
    description:
      "Massagens e drenagem adaptadas para cada trimestre, aliviando inchaço e tensões da gestação com total segurança.",
  },
  {
    name: "Tratamento para linfedema e lipedema",
    category: null,
    description:
      "Terapia especializada para estimular a circulação linfática e reduzir o desconforto associado a essas condições.",
  },
  {
    name: "Limpeza de pele",
    category: "Facial",
    description:
      "Higienização profunda com extração de impurezas, deixando a pele do rosto renovada e equilibrada.",
  },
  {
    name: "Peeling de diamante",
    category: "Facial",
    description:
      "Microesfoliação que renova a textura da pele, atenua manchas e estimula a produção de colágeno.",
  },
] as const;

export default async function ServicosPage() {
  const services = await getServices();

  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto w-full max-w-6xl px-6 py-16">
        <LayerReveal>
          <p className="font-body text-sm uppercase tracking-[0.2em] font-semibold text-forest-800">
            Serviços
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-forest-800">
            Conheça nossos serviços
          </h1>
          <p className="mt-6 max-w-2xl font-body text-base text-forest-800">
            Cada serviço foi pensado para oferecer o máximo em acolhimento,
            técnica e resultados. Escolha o que melhor se alinha com seus
            objetivos de bem-estar e beleza.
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
                  <p className="mt-3 font-body text-base text-forest-800 line-clamp-2">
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

      <section className="mx-auto w-full max-w-6xl px-6 py-16">
        <LayerReveal>
          <p className="font-body text-sm uppercase tracking-[0.2em] font-semibold text-forest-800">
            Outros procedimentos
          </p>
          <h2 className="mt-4 font-display text-3xl leading-tight text-forest-800">
            Cuidados complementares
          </h2>
        </LayerReveal>

        <StaggerGroup className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {OTHER_PROCEDURES.map((procedure) => (
            <SpotlightCard
              key={procedure.name}
              className="group h-full rounded-t-[2rem] border border-sand-200 bg-cream-50 p-8 transition-all hover:border-sage-600 hover:shadow-lg"
            >
              {procedure.category && (
                <p className="font-body text-xs uppercase tracking-widest font-semibold text-sage-600">
                  {procedure.category}
                </p>
              )}

              <h3 className="mt-2 font-display text-xl text-forest-800">
                {procedure.name}
              </h3>

              <p className="mt-3 font-body text-base text-forest-800">
                {procedure.description}
              </p>
            </SpotlightCard>
          ))}
        </StaggerGroup>
      </section>
    </main>
  );
}
