import type { Metadata } from "next";
import BeforeAfterSlider from "@/components/ui/BeforeAfterSlider";
import SpotlightCard from "@/components/ui/SpotlightCard";
import BentoGallery from "@/components/ui/BentoGallery";
import Filmstrip from "@/components/ui/Filmstrip";
import SectionNumeral from "@/components/ui/SectionNumeral";
import { StaggerGroup } from "@/components/ui/MotionPrimitives";
import { getBeforeAfterItems, getTestimonials } from "@/lib/supabase/queries";
import { BEFORE_AFTER_PLACEHOLDERS } from "@/lib/content/beforeAfterPlaceholders";

export const metadata: Metadata = {
  title: "Resultados — Camila Souza",
  description:
    "Galeria de atendimentos e resultados do Método Renata França aplicado por Camila Souza.",
};

interface GalleryItem {
  src: string;
  alt: string;
  category: string;
}

// Curated gallery: apenas fotos reais de atendimento/ambiente/detalhe (Cycle H).
// As 6 fotos originais do Cycle 0 (resultados-01..06) foram removidas: eram
// fotos de moda/produto em estúdio (Camila posando com potes de creme em
// looks de festa), sem nenhuma relação com sessão de tratamento — estavam
// rotuladas como "Sessão de drenagem"/"Atendimento" por engano.
const GALLERY_ITEMS: GalleryItem[] = [
  // Atendimento — só fotos reais de mãos aplicando técnica
  { src: "/img/resultados/resultados-09", alt: "Mãos aplicando técnica de drenagem no abdômen", category: "Atendimento" },
  { src: "/img/resultados/resultados-17", alt: "Mãos em técnica de drenagem no abdômen", category: "Atendimento" },
  { src: "/img/resultados/resultados-20", alt: "Sessão em luz dourada de fim de tarde", category: "Atendimento" },
  { src: "/img/resultados/resultados-21", alt: "Sessão completa em luz dourada", category: "Atendimento" },
  { src: "/img/resultados/resultados-23", alt: "Massagem nas costas em luz dourada", category: "Atendimento" },
  { src: "/img/resultados/resultados-24", alt: "Massagem nas costas em luz dourada, close-up", category: "Atendimento" },

  // Home Spa — antiga categoria "Ambiente" (Camila junto à maca preparada)
  { src: "/img/resultados/resultados-07", alt: "Camila junto à maca preparada", category: "Home Spa" },
  { src: "/img/resultados/resultados-15", alt: "Camila sorrindo junto à maca", category: "Home Spa" },

  // Resultados — antiga categoria "Retrato"
  { src: "/img/resultados/resultados-08", alt: "Retrato de Camila com toalha", category: "Resultados" },
  { src: "/img/resultados/resultados-16", alt: "Retrato de Camila em tom quente", category: "Resultados" },

  // Detalhes — antiga categoria "Detalhe" (singular)
  { src: "/img/resultados/resultados-10", alt: "Detalhe de mãos com óleo", category: "Detalhes" },
  { src: "/img/resultados/resultados-12", alt: "Detalhe de creme aplicado", category: "Detalhes" },
  { src: "/img/resultados/resultados-13", alt: "Detalhe de aplicação de creme", category: "Detalhes" },
  { src: "/img/resultados/resultados-14", alt: "Creme em espiral — assinatura visual", category: "Detalhes" },
  { src: "/img/resultados/resultados-22", alt: "Detalhe de mãos entrelaçadas", category: "Detalhes" },
];

const GALLERY_CATEGORIES = ["Home Spa", "Atendimento", "Detalhes", "Resultados"];


export default async function ResultadosPage() {
  const beforeAfterItems = await getBeforeAfterItems();
  const testimonials = await getTestimonials();

  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto w-full max-w-3xl px-6 py-16 text-center">
        <SectionNumeral n={1} label="Resultados" />
        <h1 className="mt-4 font-display text-4xl leading-tight text-forest-800">
          Cuidado que se vê e se sente.
        </h1>
        <p className="mt-6 font-body text-base text-forest-800">
          Uma seleção de momentos de atendimento e transformações de nossas
          clientes.
        </p>
      </section>

      {/* Before & After — sempre visível; usa placeholders até a cliente
          cadastrar fotos reais em admin/antes-depois */}
      <section className="mx-auto w-full max-w-4xl px-6 py-12">
        <h2 className="mb-8 font-display text-3xl text-forest-800">
          Antes & Depois
        </h2>
        {beforeAfterItems.length === 0 && (
          <p className="-mt-4 mb-8 font-body text-sm uppercase tracking-[0.1em] font-semibold text-forest-800">
            Fotos provisórias — em breve, casos reais de clientes
          </p>
        )}
        <StaggerGroup className="space-y-12">
          {(beforeAfterItems.length > 0
            ? beforeAfterItems
            : BEFORE_AFTER_PLACEHOLDERS
          ).map((item) => (
            <BeforeAfterSlider
              key={item.id}
              imageBefore={item.image_before}
              imageAfter={item.image_after}
              caption={item.caption}
              sessionLabel={item.session_label}
              alt={`Antes e depois - ${item.session_label || "Resultado"}`}
            />
          ))}
        </StaggerGroup>
      </section>

      {/* Curated gallery section with category filter */}
      <section className="mx-auto w-full max-w-6xl px-6 pb-20">
        <div className="text-center">
          <SectionNumeral n={2} label="Galeria" />
          <h2 className="mt-4 font-display text-3xl text-forest-800">
            Momentos de atendimento e transformação
          </h2>
        </div>
        <div className="mt-12">
          <BentoGallery items={GALLERY_ITEMS} categories={GALLERY_CATEGORIES} />
        </div>
      </section>

      {/* Testimonials — horizontal filmstrip */}
      {testimonials.length > 0 && (
        <section id="depoimentos" className="scroll-mt-24 bg-sand-200/40 py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="text-center">
              <p className="font-body text-sm uppercase tracking-[0.2em] font-semibold text-forest-800">
                Depoimentos
              </p>
              <h2 className="mt-3 font-display text-3xl text-forest-800">
                O que nossas clientes dizem
              </h2>
            </div>

            <div className="mt-12">
              <Filmstrip
                minWidth="w-[320px] sm:w-[420px]"
                gap="gap-6"
              >
                {testimonials.map((testimonial) =>
                  testimonial.screenshot_url ? (
                    <SpotlightCard
                      key={testimonial.id}
                      className="overflow-hidden rounded-t-[2.5rem] bg-cream-50 shadow-[0_1px_2px_rgba(70,90,61,0.06)] ring-1 ring-forest-800/10 transition-shadow duration-500 hover:shadow-[0_16px_36px_-14px_rgba(70,90,61,0.3)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={testimonial.screenshot_url}
                        alt={`Depoimento de ${testimonial.customer_name} — captura de conversa`}
                        className="h-auto w-full object-cover"
                      />
                    </SpotlightCard>
                  ) : (
                    <SpotlightCard
                      key={testimonial.id}
                      className="flex flex-col rounded-t-[2.5rem] bg-cream-50 p-8 pt-10 shadow-[0_1px_2px_rgba(70,90,61,0.06)] ring-1 ring-forest-800/10 transition-shadow duration-500 hover:shadow-[0_16px_36px_-14px_rgba(70,90,61,0.3)]"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none font-display text-6xl leading-none text-caramel-500/40"
                      >
                        &ldquo;
                      </span>

                      <p className="mt-2 flex-1 font-display text-lg italic leading-relaxed text-forest-800">
                        {testimonial.body}
                      </p>

                      <div className="mt-6 flex items-center justify-between border-t border-sand-200 pt-4">
                        <p className="font-body text-sm font-semibold uppercase tracking-[0.1em] text-forest-800">
                          {testimonial.customer_name}
                        </p>
                        {testimonial.rating && (
                          <div className="flex items-center gap-0.5" aria-label={`${testimonial.rating} de 5 estrelas`}>
                            {Array.from({ length: testimonial.rating }).map((_, i) => (
                              <span key={i} className="text-forest-800" aria-hidden="true">
                                ★
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </SpotlightCard>
                  )
                )}
              </Filmstrip>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
