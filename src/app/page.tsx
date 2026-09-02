import Link from "next/link";
import ArchDivider from "@/components/ui/ArchDivider";
import SignatureCurve from "@/components/ui/SignatureCurve";
import ResponsivePicture from "@/components/ui/ResponsivePicture";
import MagneticButton from "@/components/ui/MagneticButton";
import SectionNumeral from "@/components/ui/SectionNumeral";
import TestimonialCarousel from "@/components/ui/TestimonialCarousel";
import CredentialScroll from "@/components/ui/CredentialScroll";
import { LayerReveal, StaggerGroup } from "@/components/ui/MotionPrimitives";
import {
  getTestimonials,
  getActivePromotions,
  getServices,
} from "@/lib/supabase/queries";

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5512988578076";
const AGENDAR_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Olá, Camila! Gostaria de agendar um horário.",
)}`;

const PROCESS_STEPS = [
  {
    number: "01",
    title: "Primeiro Contato",
    description:
      "Clique no link, acesse a agenda da Dra. Camila e agende o seu horário de maneira fácil e segura.",
  },
  {
    number: "02",
    title: "Avaliação e Protocolo",
    description:
      "A Dra. Camila avalia seu caso e monta um protocolo personalizado — seja clínica ou Home Spa — focado no seu resultado.",
  },
  {
    number: "03",
    title: "Sessão e Resultado",
    description:
      "Na 1•ª sessão você já sente e vê o resultado imediatamente. É indicado acompanhamento contínuo para manter e ampliar os resultados.",
  },
];

const HOME_TREATMENT_SLUGS = [
  "miracle-touch",
  "drenagem-linfatica",
  "miracle-face",
  "relaxante",
  "modeladora",
];

export default async function Home() {
  const [testimonials, promotions, services] = await Promise.all([
    getTestimonials(),
    getActivePromotions(),
    getServices(),
  ]);
  const treatments = HOME_TREATMENT_SLUGS.map((slug) =>
    services.find((service) => service.slug === slug),
  ).filter((service): service is NonNullable<typeof service> =>
    Boolean(service),
  );
  return (
    <main className="flex flex-1 flex-col">
      {/* Hero — foto em tela cheia em todos os breakpoints, texto sobreposto com scrim */}
      <section className="relative flex min-h-screen w-full items-center md:items-end overflow-hidden bg-forest-800">
        <ResponsivePicture
          basePath="/img/hero/hero-07"
          alt="Retrato editorial de Camila Souza"
          className="absolute inset-0 h-full w-full object-cover object-[center_22%] md:object-[center_16%]"
          priority
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(20,26,18,0.9) 0%, rgba(20,26,18,0.55) 45%, rgba(20,26,18,0) 75%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(20,26,18,0.85) 0%, rgba(20,26,18,0) 45%, rgba(20,26,18,0.4) 100%)",
          }}
        />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-0 md:px-8 md:pb-32">
          <LayerReveal className="max-w-2xl" yOffset={56}>
            <h1 className="font-display text-5xl leading-[1.02] tracking-tight text-cream-50 md:text-6xl xl:text-7xl">
              Especialista em
              <br />
              <span className="italic text-caramel-500">
                resultados visíveis
              </span>
              <br />
              desde a primeira sessão
            </h1>
            <div className="mt-8 flex flex-wrap gap-4">
              <MagneticButton
                href="/agendar"
                className="rounded-full bg-cream-50 px-6 py-3 font-body text-base font-semibold text-forest-800 transition-colors hover:bg-sand-200"
              >
                Agende sua experiência
              </MagneticButton>
              <Link
                href="/servicos"
                className="rounded-full border-2 border-cream-50 px-6 py-3 font-body text-base font-semibold text-cream-50 transition-colors hover:border-cream-50 hover:bg-cream-50/10"
              >
                Conheça os serviços
              </Link>
            </div>
          </LayerReveal>
        </div>
      </section>

      <CredentialScroll />

      <ArchDivider className="mx-auto max-w-4xl px-6" />

      {/* Tratamentos que transformam */}
      <section className="mx-auto w-full max-w-6xl px-6 py-20">
        <LayerReveal>
          <div className="mx-auto flex flex-col items-center">
            <SectionNumeral n={1} label="O Método" />
            <h2 className="mt-4 text-center font-display text-3xl text-forest-800">
              Tratamentos que transformam
            </h2>
          </div>
          <p className="mx-auto mt-3 max-w-xl text-center font-body text-base text-forest-800">
            Cada técnica é aplicada com precisão do Método Renata França —
            resultado que você sente na primeira sessão.
          </p>
        </LayerReveal>

        <StaggerGroup className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {treatments.map((treatment) => (
            <div
              key={treatment.id}
              className="flex flex-col rounded-t-[2rem] border border-sand-200 bg-cream-50 p-8"
            >
              <h3 className="font-display text-xl text-forest-800">
                {treatment.name}
              </h3>
              {treatment.description && (
                <p className="mt-3 flex-1 font-body text-base text-forest-800">
                  {treatment.description}
                </p>
              )}
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 font-body text-sm text-forest-800">
                  <span aria-hidden="true">⏱</span>
                  <span>{treatment.duration_min} minutos</span>
                </div>
                {treatment.allows_home_spa && (
                  <div className="flex items-center gap-2 font-body text-sm text-forest-800">
                    <span aria-hidden="true">🏠</span>
                    <span>Disponível em Home Spa</span>
                  </div>
                )}
              </div>
              <Link
                href={`/servicos/${treatment.slug}`}
                className="mt-5 inline-flex items-center gap-1 font-body text-sm font-semibold uppercase tracking-[0.1em] text-caramel-500 transition-colors hover:text-forest-800"
              >
                Saber mais <span aria-hidden="true">→</span>
              </Link>
            </div>
          ))}
        </StaggerGroup>
      </section>

      {/* Processo — como funciona, do primeiro contato ao resultado */}
      <section className="bg-sand-200/40 py-20">
        <div className="mx-auto w-full max-w-6xl px-6">
          <LayerReveal>
            <div className="mx-auto flex flex-col items-center">
              <SectionNumeral n={2} label="Processo" />
              <h2 className="mt-4 text-center font-display text-3xl text-forest-800">
                Seu caminho até o resultado
              </h2>
            </div>
            <p className="mx-auto mt-3 max-w-xl text-center font-body text-base text-forest-800">
              Simples, personalizado e sem complicação.
            </p>
          </LayerReveal>

          <StaggerGroup className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3">
            {PROCESS_STEPS.map((step) => (
              <div key={step.number} className="text-center md:text-left">
                <span className="font-display text-4xl text-caramel-500">
                  {step.number}
                </span>
                <h3 className="mt-2 font-display text-xl text-forest-800">
                  {step.title}
                </h3>
                <p className="mt-3 font-body text-base text-forest-800">
                  {step.description}
                </p>
              </div>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Respiro fotográfico em tela cheia — textura e detalhe */}
      {/* <section className="w-full">
        <LayerReveal>
          <ResponsivePicture
            basePath="/img/resultados/resultados-14"
            alt="Macro do creme em espiral sobre a pele — assinatura visual da marca"
            className="h-[60vh] w-full object-cover"
          />
        </LayerReveal>
      </section> */}

      {/* Promoções — só aparece quando há promoção ativa cadastrada em
          admin/promocoes; nenhum dado é inventado (ver getActivePromotions) */}

      {/* Home Spa — bloco de inversão intencional */}
      <section className="bg-forest-800 py-20 text-cream-50">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 md:grid-cols-2">
          <LayerReveal>
            <ResponsivePicture
              basePath="/img/home-spa/home-spa-16"
              alt="Maca de massagem preparada para atendimento Home Spa junto à piscina"
              widths={[640, 1280]}
              className="aspect-[2/3] w-full max-h-[560px] object-cover"
            />
          </LayerReveal>

          <LayerReveal delay={0.1}>
            <SectionNumeral n={3} label="Home Spa" color="text-caramel-500" />
            <h2 className="mt-4 font-display text-3xl leading-tight md:text-4xl">
              Um verdadeiro spa, dentro da sua casa.
            </h2>
            <p className="mt-6 max-w-md font-body text-base text-cream-50">
              Levo até você toda a estrutura necessária para o atendimento, com
              o mesmo cuidado, padrão e excelência de um atendimento
              profissional em clínica — para que você não precise se preocupar
              com nada.
            </p>
            <a
              href="/agendar"
              className="mt-8 inline-block rounded-full border border-caramel-500 px-6 py-3 font-body text-base font-semibold text-cream-50 transition-colors hover:bg-cream-50 hover:text-forest-800"
            >
              Agendar minha experiência
            </a>
          </LayerReveal>
        </div>
      </section>

      {promotions.length > 0 && (
        <section id="promocoes" className="mx-auto w-full max-w-6xl px-6 py-20">
          <LayerReveal>
            <div className="mx-auto flex flex-col items-center">
              <SectionNumeral n={4} label="Promoções" />
              <h2 className="mt-4 text-center font-display text-3xl text-forest-800">
                Ofertas do momento
              </h2>
            </div>
          </LayerReveal>

          <StaggerGroup className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {promotions.map((promotion) => (
              <div
                key={promotion.id}
                className="flex flex-col overflow-hidden rounded-t-[2rem] border border-sand-200 bg-cream-50"
              >
                {promotion.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={promotion.image_url}
                    alt={promotion.title}
                    className="h-48 w-full object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-8">
                  <h3 className="font-display text-xl text-forest-800">
                    {promotion.title}
                  </h3>
                  {promotion.description && (
                    <p className="mt-3 flex-1 font-body text-base text-forest-800">
                      {promotion.description}
                    </p>
                  )}
                  {promotion.valid_until && (
                    <p className="mt-5 font-body text-sm font-semibold uppercase tracking-[0.1em] text-caramel-500">
                      Válida até {promotion.valid_until}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </StaggerGroup>
        </section>
      )}
      {/* Depoimentos em destaque — só depoimentos com texto (captura de tela não cabe numa citação) */}
      {(() => {
        const textTestimonials = [...testimonials]
          .reverse()
          .filter((t): t is typeof t & { body: string } => Boolean(t.body));
        return (
          textTestimonials.length > 0 && (
            <div className="bg-cream-50/50">
              <TestimonialCarousel testimonials={textTestimonials} />
              <div className="mx-auto w-full max-w-3xl px-6 pb-4 text-center">
                <Link
                  href="/resultados#depoimentos"
                  className="font-body text-sm uppercase tracking-[0.15em] text-forest-800 transition-colors"
                >
                  Ver mais depoimentos
                </Link>
              </div>
            </div>
          )
        );
      })()}

      {/* CTA final */}
      <section className="mx-auto w-full max-w-3xl px-6 py-20 text-center">
        <h2 className="font-display text-3xl font-medium italic leading-relaxed tracking-tight text-forest-800 md:text-4xl">
          Seu corpo merece o melhor cuidado.
        </h2>
        {/* <MagneticButton
          href={AGENDAR_URL}
          target="_blank"
          rel="noopener noreferrer"
          strength={14}
          className="mt-8 inline-block rounded-full bg-forest-800 px-8 py-4 font-body text-base font-semibold text-cream-50 transition-colors hover:bg-sage-600"
        >
          Agendar pelo WhatsApp
        </MagneticButton> */}
      </section>
    </main>
  );
}
