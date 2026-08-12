import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getServiceBySlug } from "@/lib/supabase/queries";
import ArchDivider from "@/components/ui/ArchDivider";
import { LayerReveal } from "@/components/ui/MotionPrimitives";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5512988578076";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);

  if (!service) {
    return {
      title: "Serviço não encontrado",
    };
  }

  return {
    title: `${service.name} — Camila Souza`,
    description:
      service.description ||
      `Conheça o serviço ${service.name} com Camila Souza, especialista em Método Renata França.`,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  const agendarUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Olá, Camila! Gostaria de agendar o serviço: ${service.name}`,
  )}`;

  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto w-full max-w-4xl px-6 py-16">
        <LayerReveal>
          <p className="font-body text-sm uppercase tracking-[0.2em] font-semibold text-forest-800">
            Serviço
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-forest-800">
            {service.name}
          </h1>

          {service.description && (
            <p className="mt-6 font-body text-base text-forest-800">
              {service.description}
            </p>
          )}

          <div className="mt-8 flex gap-4">
            <div className="text-center">
              <p className="font-body text-sm uppercase tracking-widest font-semibold text-forest-800">
                Duração
              </p>
              <p className="mt-2 font-display text-2xl text-forest-800">
                {service.duration_min} min
              </p>
            </div>

            {service.allows_home_spa && (
              <div className="border-l border-sand-200 pl-4">
                <p className="font-body text-sm uppercase tracking-widest font-semibold text-forest-800">
                  Disponibilidade
                </p>
                <p className="mt-2 font-body text-base text-forest-800">
                  🏠 Home Spa disponível
                </p>
              </div>
            )}
          </div>
        </LayerReveal>
      </section>

      <ArchDivider className="mx-auto max-w-4xl px-6" />

      <section className="mx-auto w-full max-w-4xl px-6 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          {service.indications && service.indications.length > 0 && (
            <LayerReveal>
              <div>
                <h2 className="font-display text-2xl text-forest-800">
                  Indicações
                </h2>
                <ul className="mt-6 space-y-3">
                  {service.indications.map((indication) => (
                    <li
                      key={indication}
                      className="flex items-start gap-3 font-body text-sm text-forest-800"
                    >
                      <span className="mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-sage-600" />
                      {indication}
                    </li>
                  ))}
                </ul>
              </div>
            </LayerReveal>
          )}

          {service.contraindications && service.contraindications.length > 0 && (
            <LayerReveal delay={0.1}>
              <div>
                <h2 className="font-display text-2xl text-forest-800">
                  Contraindicações
                </h2>
                <ul className="mt-6 space-y-3">
                  {service.contraindications.map((contraindication) => (
                    <li
                      key={contraindication}
                      className="flex items-start gap-3 font-body text-sm text-forest-800"
                    >
                      <span className="mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-caramel-500" />
                      {contraindication}
                    </li>
                  ))}
                </ul>
              </div>
            </LayerReveal>
          )}
        </div>
      </section>

      <section className="bg-forest-800 py-16 text-cream-50">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <LayerReveal>
            <h2 className="font-display text-3xl">
              Pronto para começar?
            </h2>
            <p className="mt-4 font-body text-base text-cream-50">
              Entre em contato pelo WhatsApp para agendar sua sessão de{" "}
              {service.name.toLowerCase()}.
            </p>
            <a
              href={agendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-block rounded-full bg-forest-800 px-8 py-4 font-body text-base text-cream-50 font-semibold transition-colors hover:bg-sage-600"
            >
              Agendar pelo WhatsApp
            </a>
          </LayerReveal>
        </div>
      </section>
    </main>
  );
}
