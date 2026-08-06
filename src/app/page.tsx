import Link from "next/link";
import ArchDivider from "@/components/ui/ArchDivider";
import SignatureCurve from "@/components/ui/SignatureCurve";
import ResponsivePicture from "@/components/ui/ResponsivePicture";
import MagneticButton from "@/components/ui/MagneticButton";
import SectionNumeral from "@/components/ui/SectionNumeral";
import PullQuote from "@/components/ui/PullQuote";
import StatBand from "@/components/ui/StatBand";
import { LayerReveal, StaggerGroup } from "@/components/ui/MotionPrimitives";
import { getTestimonials } from "@/lib/supabase/queries";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5512988578076";
const AGENDAR_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Olá, Camila! Gostaria de agendar um horário.",
)}`;

const CREDENTIALS = [
  "MÉTODO RENATA FRANÇA",
  "PUPILA PREMIUM",
  "DRENAGEM LINFÁTICA",
  "PRÉ-OPERATÓRIO",
  "PÓS-OPERATÓRIO",
  "HOME SPA · SJC & JACAREÍ",
];

const METHOD_TECHNIQUES = [
  {
    name: "Miracle Touch",
    description:
      "A massagem de alto padrão do Método Renata França — pressão, ritmo e manobras exclusivas com resultado sentido desde a primeira sessão.",
  },
  {
    name: "Drenagem Linfática",
    description:
      "Reduz edemas, ativa a circulação e potencializa o sistema linfático — a base do pré e pós-operatório seguro.",
  },
  {
    name: "Modeladora",
    description:
      "Técnicas manuais exclusivas para definição e contorno corporal, com resultado progressivo a cada sessão.",
  },
];

export default async function Home() {
  const testimonials = await getTestimonials();
  return (
    <main className="flex flex-1 flex-col">
      {/* Hero — foto de fundo com scrim lateral, texto sobre a imagem */}
      <section className="relative min-h-[640px] w-full overflow-hidden md:min-h-[720px]">
        <ResponsivePicture
          basePath="/img/hero/hero-01"
          alt="Retrato de Camila Souza"
          className="absolute inset-0 h-full w-full object-cover"
          priority
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(70,90,61,0.95) 0%, rgba(70,90,61,0.92) 40%, rgba(70,90,61,0.6) 62%, rgba(70,90,61,0.15) 100%)",
          }}
        />
        <div className="relative mx-auto flex h-full max-w-6xl items-center px-6 py-24">
          <LayerReveal className="max-w-md">
            <p className="font-body text-sm uppercase tracking-[0.2em] text-caramel-500">
              Método Renata França · Pupila Premium
            </p>
            <h1 className="mt-4 font-display text-4xl leading-tight text-cream-50 md:text-5xl">
              Um refúgio de bem-estar, feito com técnica e cuidado genuíno.
            </h1>
            <p
              className="mt-6 font-body text-lg font-medium text-cream-50"
              style={{ textShadow: "0 2px 14px rgba(0,0,0,0.45)" }}
            >
              Eu sou a Camila Souza — mais de 10 anos dedicados à estética
              corporal e facial, especialista em pré e pós-operatório, com
              atendimento em clínica e no conforto do seu lar através do Home
              Spa.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <MagneticButton
                href={AGENDAR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-caramel-500 px-6 py-3 font-body text-sm font-semibold text-forest-800 transition-colors hover:bg-cream-50"
              >
                Agendar sessão
              </MagneticButton>
              <Link
                href="/servicos"
                className="rounded-full border border-cream-50/50 px-6 py-3 font-body text-sm text-cream-50 transition-colors hover:border-cream-50 hover:bg-cream-50/10"
              >
                Ver serviços
              </Link>
            </div>
          </LayerReveal>
        </div>
      </section>

      <StatBand />

      {/* Marquee de credenciais */}
      <section className="border-y border-sand-200 bg-sand-200/40 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-2 px-6 font-body text-xs uppercase tracking-[0.15em] text-forest-800/90">
          {CREDENTIALS.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </section>

      {/* Manifesto com inset visual */}
      <section className="mx-auto w-full max-w-4xl px-6 py-20">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
          <div className="text-center md:text-left">
            <div className="mx-auto mb-8 h-24 w-24 text-sage-600 md:mx-0">
              <SignatureCurve />
            </div>
            <p className="font-display text-2xl leading-relaxed text-forest-800 md:text-3xl">
              &ldquo;Tenho 29 anos, mineira, falante e amo um cafezinho. Carrego
              comigo a missão de promover autoestima e bem-estar através do
              trabalho de minhas mãos.&rdquo;
            </p>
            <p className="mt-4 font-body text-sm uppercase tracking-[0.15em] text-sage-600">
              — Camila Souza
            </p>
          </div>
          <LayerReveal delay={0.1}>
            <ResponsivePicture
              basePath="/img/hero/hero-02"
              alt="Retrato de Camila Souza"
              className="h-[420px] w-full rounded-2xl object-cover"
            />
          </LayerReveal>
        </div>
      </section>

      <ArchDivider className="mx-auto max-w-4xl px-6" />

      {/* O Método */}
      <section className="mx-auto w-full max-w-6xl px-6 py-20">
        <LayerReveal>
          <div className="mx-auto flex flex-col items-center">
            <SectionNumeral n={2} label="O Método" />
            <h2 className="mt-4 text-center font-display text-3xl text-forest-800">
              O Método Renata França
            </h2>
          </div>
          <p className="mx-auto mt-3 max-w-xl text-center font-body text-sm text-forest-800/90">
            Técnica licenciada, reconhecida internacionalmente — aplicada por
            Camila com a certificação de Pupila Premium.
          </p>
        </LayerReveal>

        <StaggerGroup className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {METHOD_TECHNIQUES.map((technique) => (
            <div
              key={technique.name}
              className="rounded-t-[2rem] border border-sand-200 bg-cream-50 p-8"
            >
              <h3 className="font-display text-xl text-sage-600">
                {technique.name}
              </h3>
              <p className="mt-3 font-body text-sm text-forest-800/90">
                {technique.description}
              </p>
            </div>
          ))}
        </StaggerGroup>
      </section>

      {/* Respiro fotográfico em tela cheia — textura e detalhe */}
      <section className="w-full">
        <LayerReveal>
          <ResponsivePicture
            basePath="/img/resultados/resultados-14"
            alt="Macro do creme em espiral sobre a pele — assinatura visual da marca"
            className="h-[60vh] w-full object-cover"
          />
        </LayerReveal>
      </section>

      {/* Home Spa — bloco de inversão intencional */}
      <section className="bg-forest-800 py-20 text-cream-50">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 md:grid-cols-2">
          <LayerReveal>
            <ResponsivePicture
              basePath="/img/home-spa/home-spa-04"
              alt="Ambiente de Home Spa preparado por Camila Souza"
              widths={[640, 1280]}
              className="h-[420px] w-full rounded-2xl object-cover"
            />
          </LayerReveal>

          <LayerReveal delay={0.1}>
            <SectionNumeral n={3} label="Home Spa" />
            <h2 className="mt-4 font-display text-3xl leading-tight md:text-4xl">
              Um verdadeiro spa, dentro da sua casa.
            </h2>
            <p className="mt-6 max-w-md font-body text-sm text-cream-50/90">
              Levo comigo todo o material necessário para transformar seu
              espaço — você não precisa se preocupar com nada. Conforto,
              praticidade e o mesmo resultado da clínica, sem sair de casa.
            </p>
            <a
              href="/home-spa"
              className="mt-8 inline-block rounded-full border border-caramel-500 px-6 py-3 font-body text-sm text-cream-50 transition-colors hover:bg-caramel-500 hover:text-forest-800"
            >
              Conhecer planos GOLD e DIAMANTE
            </a>
          </LayerReveal>
        </div>
      </section>

      {/* Depoimento em destaque */}
      {testimonials.length > 0 && (
        <div className="bg-cream-50/50">
          <PullQuote
            quote={testimonials[testimonials.length - 1].body}
            author={testimonials[testimonials.length - 1].customer_name}
          />
          <div className="mx-auto w-full max-w-3xl px-6 pb-4 text-center">
            <Link
              href="/resultados"
              className="font-body text-sm uppercase tracking-[0.15em] text-sage-600 transition-colors hover:text-forest-800"
            >
              Ver mais depoimentos
            </Link>
          </div>
        </div>
      )}

      {/* CTA final */}
      <section className="mx-auto w-full max-w-3xl px-6 py-20 text-center">
        <h2 className="font-display text-3xl text-forest-800">
          Seu corpo merece o melhor cuidado.
        </h2>
        <MagneticButton
          href={AGENDAR_URL}
          target="_blank"
          rel="noopener noreferrer"
          strength={14}
          className="mt-8 inline-block rounded-full bg-sage-600 px-8 py-4 font-body text-sm text-cream-50 transition-colors hover:bg-forest-800"
        >
          Agendar pelo WhatsApp
        </MagneticButton>
      </section>
    </main>
  );
}
