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

// Curated gallery (Cycle H + curadoria manual): sem categoria "Todos" — cada
// categoria mostra exclusivamente suas próprias fotos, sem sobreposição.
const GALLERY_ITEMS: GalleryItem[] = [
  // Home Spa — as 2 fotos já existentes + 4 novas de Fotos/HomeSpaGaleria
  { src: "/img/resultados/resultados-07", alt: "Camila junto à maca preparada", category: "Home Spa" },
  { src: "/img/resultados/resultados-15", alt: "Camila sorrindo junto à maca", category: "Home Spa" },
  { src: "/img/resultados/resultados-26", alt: "Momento do Home Spa preparado no lar da cliente", category: "Home Spa" },
  { src: "/img/resultados/resultados-27", alt: "Momento do Home Spa preparado no lar da cliente", category: "Home Spa" },
  { src: "/img/resultados/resultados-28", alt: "Momento do Home Spa preparado no lar da cliente", category: "Home Spa" },
  { src: "/img/resultados/resultados-29", alt: "Momento do Home Spa preparado no lar da cliente", category: "Home Spa" },

  // Atendimento — só as novas fotos de Fotos/AtendimentoGaleria
  { src: "/img/resultados/resultados-30", alt: "Camila em atendimento, aplicando técnica do Método Renata França", category: "Atendimento" },
  { src: "/img/resultados/resultados-31", alt: "Camila em atendimento, aplicando técnica do Método Renata França", category: "Atendimento" },
  { src: "/img/resultados/resultados-32", alt: "Camila em atendimento, aplicando técnica do Método Renata França", category: "Atendimento" },
  { src: "/img/resultados/resultados-33", alt: "Camila em atendimento, aplicando técnica do Método Renata França", category: "Atendimento" },
  { src: "/img/resultados/resultados-34", alt: "Camila em atendimento, aplicando técnica do Método Renata França", category: "Atendimento" },
  { src: "/img/resultados/resultados-35", alt: "Camila em atendimento, aplicando técnica do Método Renata França", category: "Atendimento" },
  { src: "/img/resultados/resultados-36", alt: "Camila em atendimento, aplicando técnica do Método Renata França", category: "Atendimento" },
  { src: "/img/resultados/resultados-37", alt: "Camila em atendimento, aplicando técnica do Método Renata França", category: "Atendimento" },

  // Detalhes — só as novas fotos de Fotos/DetalhesGaleria
  { src: "/img/resultados/resultados-38", alt: "Detalhe da aplicação de produto durante o atendimento", category: "Detalhes" },
  { src: "/img/resultados/resultados-39", alt: "Detalhe da aplicação de produto durante o atendimento", category: "Detalhes" },

  // Resultados — só as novas fotos de Fotos/ResultadosGaleria
  { src: "/img/resultados/resultados-40", alt: "Resultado do tratamento com o Método Renata França", category: "Resultados" },
  { src: "/img/resultados/resultados-41", alt: "Resultado do tratamento com o Método Renata França", category: "Resultados" },
  { src: "/img/resultados/resultados-42", alt: "Resultado do tratamento com o Método Renata França", category: "Resultados" },
  { src: "/img/resultados/resultados-43", alt: "Resultado do tratamento com o Método Renata França", category: "Resultados" },
  { src: "/img/resultados/resultados-44", alt: "Resultado do tratamento com o Método Renata França", category: "Resultados" },
  { src: "/img/resultados/resultados-45", alt: "Resultado do tratamento com o Método Renata França", category: "Resultados" },
  { src: "/img/resultados/resultados-46", alt: "Resultado do tratamento com o Método Renata França", category: "Resultados" },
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
          Cuidados que vê no corpo e sente na pele.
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
          <BentoGallery
            items={GALLERY_ITEMS}
            categories={GALLERY_CATEGORIES}
            showAllFilter={false}
          />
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
