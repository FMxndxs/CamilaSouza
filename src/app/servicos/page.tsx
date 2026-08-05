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

export default async function ServicosPage() {
  const services = await getServices();

  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto w-full max-w-6xl px-6 py-16">
        <LayerReveal>
          <p className="font-body text-sm uppercase tracking-[0.2em] text-sage-600">
            Serviços
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-forest-800">
            Conheça nossos serviços
          </h1>
          <p className="mt-6 max-w-2xl font-body text-base text-forest-800/80">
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
                <h3 className="font-display text-xl text-sage-600 group-hover:text-forest-800 transition-colors">
                  {service.name}
                </h3>

                {service.description && (
                  <p className="mt-3 font-body text-sm text-forest-800/75 line-clamp-2">
                    {service.description}
                  </p>
                )}

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 font-body text-xs text-forest-800/70">
                    <span>⏱</span>
                    <span>{service.duration_min} minutos</span>
                  </div>

                  {service.allows_home_spa && (
                    <div className="flex items-center gap-2 font-body text-xs text-sage-600">
                      <span>🏠</span>
                      <span>Disponível em Home Spa</span>
                    </div>
                  )}
                </div>

                {service.indications && service.indications.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-sand-200/50">
                    <p className="text-xs font-body text-forest-800/60 uppercase tracking-widest">
                      Indicações
                    </p>
                    <ul className="mt-2 space-y-1">
                      {service.indications.slice(0, 2).map((indication) => (
                        <li
                          key={indication}
                          className="text-xs font-body text-forest-800/70"
                        >
                          • {indication}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-6 inline-block font-body text-sm font-medium text-sage-600 group-hover:text-forest-800 transition-colors">
                  Ver detalhes →
                </div>
              </SpotlightCard>
            </Link>
          ))}
        </StaggerGroup>
      </section>
    </main>
  );
}
