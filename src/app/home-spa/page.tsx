import type { Metadata } from "next";
import Link from "next/link";
import ArchDivider from "@/components/ui/ArchDivider";
import ResponsivePicture from "@/components/ui/ResponsivePicture";
import SectionNumeral from "@/components/ui/SectionNumeral";
import PullQuote from "@/components/ui/PullQuote";
import BentoGallery from "@/components/ui/BentoGallery";
import RitualScroll from "@/components/ui/RitualScroll";
import { LayerReveal, StaggerGroup } from "@/components/ui/MotionPrimitives";
import { getHomeSpaPlans } from "@/lib/supabase/queries";
import { TESTIMONIALS_FALLBACK } from "@/lib/supabase/fallback-data";
import { Smartphone, Clock, Sparkles, Crown, TrendingDown } from "lucide-react";

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5512988578076";
const AGENDAR_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Olá, Camila! Gostaria de saber mais sobre o Home Spa.",
)}`;

export const metadata: Metadata = {
  title: "Home Spa — Camila Souza",
  description:
    "Um verdadeiro spa no conforto da sua casa, em São José dos Campos e Jacareí. Planos OURO e DIAMANTE do Método Renata França.",
};

const BENEFITS = [
  {
    title: "Conforto",
    icon: Smartphone,
    description: "Atendimento exclusivo",
  },
  {
    title: "Praticidade",
    icon: Clock,
    description: "Facilita sua rotina",
  },
  {
    title: "Exclusividade",
    icon: Crown,
    description: "Sem pressa",
  },
  {
    title: "Otimiza o tempo",
    icon: Sparkles,
    description: "Evita longos deslocamentos até a clínica",
  },
  {
    title: "Economia",
    icon: TrendingDown,
    description: "Tempo, gasolina, estacionamento",
  },
];

const BRIEFING_CHIPS = [
  "Sensação de estar em um Spa sem sair de casa",
  "Sem estresse logístico",
  "Mais tempo para você",
  "Sem trânsito",
  "Sem correria",
];

const SETUP_ITEMS = [
  "Maca profissional",
  "Enxoval completo",
  "Decoração",
  "Aromatização",
  "Música ambiente",
  "Manta térmica",
  "Toalhas macias",
  "Tapete",
  "Pantufas",
];

const RITUAL_STEPS = [
  {
    number: "01",
    title: "Chegada",
    description:
      "Eu te atendo no conforto de seu lar, hotel ou espaço escolhido para seu atendimento, com total discrição e acolhimento",
    image: "/img/home-spa/home-spa-06",
    alt: "Ambiente de Home Spa preparado com produtos e maca",
  },
  {
    number: "02",
    title: "Preparação",
    description:
      "Cada detalhe é preparado com carinho para transformar o ambiente em um verdadeiro momento de relaxamento, conforto e bem-estar.",
    image: "/img/home-spa/home-spa-07",
    alt: "Maca preparada para sessão de Home Spa",
  },
  {
    number: "03",
    title: "A sessão",
    description: "Técnica impecável com o mesmo padrão da clínica",
    image: "/img/home-spa/home-spa-09",
    alt: "Aplicação de massagem do Método Renata França",
  },
  {
    number: "04",
    title: "Resultado",
    description: "Corpo relaxado, mente em paz, resultado visível",
    image: "/img/home-spa/home-spa-11",
    alt: "Cliente em total relaxamento pós-sessão",
  },
];

const GALLERY_ITEMS = [
  {
    src: "/img/home-spa/home-spa-06",
    alt: "Still-life ritual: maca preparada com produtos Renata França",
    category: "ambiente",
  },
  {
    src: "/img/home-spa/home-spa-09",
    alt: "Sessão de massagem em luz dourada",
    category: "atendimento",
  },
  {
    src: "/img/home-spa/home-spa-10",
    alt: "Aplicação de técnica nas costas da cliente",
    category: "atendimento",
  },
  {
    src: "/img/home-spa/home-spa-08",
    alt: "Retrato de Camila junto à maca de Home Spa",
    category: "retrato",
  },
  {
    src: "/img/resultados/resultados-21",
    alt: "Sessão completa em luz dourada — qualidade hero",
    category: "atendimento",
  },
  {
    src: "/img/home-spa/home-spa-detalhe-16",
    alt: "Detalhe do atendimento Home Spa",
    category: "detalhe",
  },
  {
    src: "/img/home-spa/home-spa-detalhe-17",
    alt: "Detalhe do atendimento Home Spa",
    category: "detalhe",
  },
  {
    src: "/img/home-spa/home-spa-detalhe-18",
    alt: "Detalhe do atendimento Home Spa",
    category: "detalhe",
  },
  {
    src: "/img/resultados/resultados-07",
    alt: "Camila junto à maca preparada no ambiente",
    category: "ambiente",
  },
  {
    src: "/img/resultados/resultados-08",
    alt: "Retrato de Camila com produtos da Renata França",
    category: "retrato",
  },
  {
    src: "/img/resultados/resultados-20",
    alt: "Sessão em luz dourada — aplicação de técnica",
    category: "atendimento",
  },
  {
    src: "/img/home-spa/home-spa-detalhe-19",
    alt: "Detalhe do atendimento Home Spa",
    category: "detalhe",
  },
];

export default async function HomeSpaPage() {
  const plans = await getHomeSpaPlans();
  const isabelaTestimonial = TESTIMONIALS_FALLBACK.find(
    (t) => t.customer_name === "Isabela C." && t.body,
  );

  return (
    <main className="flex flex-1 flex-col">
      {/* Hero em tela cheia */}
      <section className="relative min-h-screen w-full overflow-hidden">
        <ResponsivePicture
          basePath="/img/home-spa/home-spa-06"
          alt="Still-life do ritual Home Spa: maca preparada com produtos Renata França"
          className="absolute inset-0 h-full w-full object-cover"
          priority
        />
        <div className="absolute inset-0 bg-forest-800/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-800/90 via-forest-800/50 to-transparent" />
        <div className="relative flex h-full items-end justify-center pb-16 text-center">
          <LayerReveal className="max-w-2xl rounded-3xl bg-forest-800/35 px-8 py-8 backdrop-blur-sm">
            <h1 className="font-display text-5xl leading-tight text-cream-50 md:text-6xl">
              Um refúgio de beleza e bem-estar no conforto do seu lar
            </h1>
            <p className="mt-6 font-body text-base text-cream-50 md:text-lg">
              Você vive dizendo que sua rotina é corrida e nunca sobra tempo
              para você? Seu momento de pausa começa aqui — conforto,
              praticidade e autocuidado no seu tempo.
            </p>
            <Link
              href="/agendar"
              className="mt-8 inline-block rounded-full bg-forest-800 px-8 py-4 font-body text-sm font-semibold text-cream-50 ring-2 ring-caramel-500 transition-all hover:bg-forest-800/90 hover:shadow-lg"
            >
              Agendar minha experiência
            </Link>
          </LayerReveal>
        </div>
      </section>

      {/* Abertura — o Home Spa se encaixa na rotina da cliente */}
      <section className="w-full bg-cream-50 px-6 py-16">
        <LayerReveal className="mx-auto max-w-3xl text-center">
          <p className="font-body text-lg text-forest-800">
            O Home Spa nasceu para se encaixar na sua agenda, de acordo com a
            sua disponibilidade e realidade. Você não precisa se preocupar com
            nada — eu levo todo o material necessário para transformar seu
            espaço em um momento exclusivo de refúgio e bem-estar.
          </p>
          <p className="mt-4 font-display text-xl italic text-forest-800">
            Priorizar sua saúde não é luxo, é necessidade.
          </p>
        </LayerReveal>
      </section>

      {/* Sequência do ritual em 4 momentos — scrollytelling em tela cheia */}
      <section className="w-full bg-cream-50">
        <div className="px-6 pt-20">
          <LayerReveal className="mx-auto mb-4 max-w-6xl">
            <SectionNumeral n={1} label="A experiência em 4 momentos" />
            <h2 className="mt-4 font-display text-4xl text-forest-800">
              Do acolhimento ao resultado
            </h2>
          </LayerReveal>
        </div>

        <RitualScroll steps={RITUAL_STEPS} />
      </section>

      <ArchDivider className="mx-auto max-w-4xl px-6" />

      {/* Como é feita a montagem — organização e equipamentos no lar do cliente */}
      <section className="mx-auto w-full max-w-6xl px-6 py-20">
        <LayerReveal className="mb-4 text-center">
          <SectionNumeral n={2} label="Bastidores" />
          <h2 className="mt-4 font-display text-4xl text-forest-800">
            Como monto o seu
            <br />
            Home Spa
          </h2>
          <p className="mx-auto mt-4 max-w-xl font-body text-base text-forest-800">
            Cada detalhe é pensado para transformar o conforto da sua casa em
            uma verdadeira experiência de Spa. Eu levo até você toda a estrutura
            necessária para o atendimento, para que você não precise se
            preocupar com nada.
          </p>
          <p className="mx-auto mt-4 max-w-xl font-body text-base text-forest-800">
            Preparo o ambiente para receber você, criando uma atmosfera
            acolhedora e exclusiva — nos dias frios e chuvosos, a manta térmica
            traz ainda mais conforto para o seu momento de relaxamento.
          </p>
        </LayerReveal>

        <LayerReveal className="mx-auto mt-6 flex max-w-xl flex-wrap justify-center gap-3">
          {SETUP_ITEMS.map((item) => (
            <span
              key={item}
              className="rounded-full border border-sage-600 px-4 py-2 font-body text-sm font-semibold text-forest-800"
            >
              {item}
            </span>
          ))}
        </LayerReveal>

        <LayerReveal className="mx-auto mt-8 max-w-xl text-center">
          <p className="font-display text-xl italic text-forest-800">
            Tudo é preparado para despertar os 5 sentidos e fazer você sentir
            que o Spa veio até você — uma experiência exclusiva com o Método
            Renata França, no conforto do seu lar.
          </p>
        </LayerReveal>

        <StaggerGroup className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {["home-spa-12", "home-spa-13", "home-spa-14", "home-spa-15"].map(
            (basename) => (
              <ResponsivePicture
                key={basename}
                basePath={`/img/home-spa/${basename}`}
                alt="Organização e montagem do Home Spa"
                widths={[640, 1280]}
                className="w-full object-cover"
                style={{ aspectRatio: "1/1" }}
              />
            ),
          )}
        </StaggerGroup>
      </section>

      {/* Vantagens redesenhadas */}
      <section className="mx-auto w-full max-w-6xl px-6 py-20">
        <LayerReveal className="mb-12">
          <SectionNumeral n={3} label="Por que escolher o Home Spa" />
        </LayerReveal>

        <StaggerGroup
          className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3"
          itemClassName="group"
        >
          {BENEFITS.map((benefit) => {
            const IconComponent = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="flex flex-col items-center rounded-2xl border border-sage-600/20 bg-gradient-to-br from-sage-600/5 to-transparent p-8 transition-all hover:border-sage-600/40 hover:shadow-lg"
              >
                <div className="rounded-full bg-caramel-500/10 p-4 transition-colors group-hover:bg-caramel-500/20">
                  <IconComponent className="h-6 w-6 text-forest-800" />
                </div>
                <h3 className="mt-4 font-display text-xl text-forest-800">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-center font-body text-sm text-forest-800">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </StaggerGroup>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {BRIEFING_CHIPS.map((chip) => (
            <span
              key={chip}
              className="rounded-full border border-sage-600 px-4 py-2 font-body text-sm font-semibold text-forest-800"
            >
              {chip}
            </span>
          ))}
        </div>

        <LayerReveal className="mx-auto mt-12 max-w-2xl text-center">
          <p className="font-body text-base text-forest-800">
            Home Spa é para você que tem rotina intensa, valoriza conforto,
            privacidade e exclusividade.
          </p>
          <p className="mt-6 font-body text-base text-forest-800">
            Quer cuidar do corpo e da mente sem precisar sair de casa,
            encontrando um momento de pausa em meio à correria do dia a dia.
            Busca mais do que uma massagem: uma experiência completa de
            bem-estar, com atendimento personalizado e resultados que você sente
            e vê no corpo.
          </p>
          <p className="mt-6 font-body text-base text-forest-800">
            Enquanto eu cuido de você, sua única preocupação é descansar e
            desacelerar. Permita-se viver esse momento sem pressa, no conforto
            do seu lar.
          </p>
          <p className="mt-6 font-display text-xl italic text-forest-800">
            “Discrição e profissionalismo fazem parte do atendimento Home Spa.”
          </p>
        </LayerReveal>
      </section>

      {/* Planos OURO/DIAMANTE redesenhados */}
      <section className="w-full bg-gradient-to-b from-forest-800 to-forest-800/95 py-20 text-cream-50">
        <div className="mx-auto max-w-6xl px-6">
          <LayerReveal className="mb-12 text-center">
            <SectionNumeral n={4} />
            <h2 className="mt-4 font-display text-4xl">Escolha seu plano</h2>
            <p className="mt-4 font-body text-base text-cream-50">
              Dois caminhos para uma vida melhor
            </p>
          </LayerReveal>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {plans.map((plan, index) => {
              const isOuro = plan.name === "OURO";
              const borderColor = isOuro
                ? "border-caramel-500"
                : "border-sage-600";
              const bgTint = isOuro ? "bg-caramel-500/15" : "bg-sage-600/15";
              const badgeClasses = isOuro
                ? "text-forest-800 bg-caramel-500/15 border-2 border-caramel-500"
                : "text-forest-800 bg-sage-600/15 border-2 border-sage-600";

              return (
                <LayerReveal key={plan.id} delay={index * 0.1}>
                  <div
                    className={`group flex flex-col rounded-3xl bg-cream-50 p-8 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.35)] transition-all hover:shadow-[0_24px_60px_-16px_rgba(0,0,0,0.45)] md:p-10 border-2 ${borderColor}`}
                  >
                    <div
                      className={`inline-block w-fit rounded-full px-4 py-2 text-sm uppercase tracking-[0.08em] font-semibold ${badgeClasses}`}
                    >
                      <p className="font-wordmark text-forest-800">
                        {plan.name}
                      </p>
                    </div>

                    <div className="mt-6 space-y-3">
                      <div>
                        <p className="font-body text-sm uppercase tracking-[0.08em] text-forest-800 font-semibold">
                          Duração por sessão
                        </p>
                        <p className="mt-1 font-display text-2xl text-forest-800">
                          {plan.duration_min} min
                        </p>
                      </div>
                      <div>
                        <p className="font-body text-sm uppercase tracking-[0.08em] text-forest-800 font-semibold">
                          Frequência semanal
                        </p>
                        <p className="mt-1 font-display text-2xl text-forest-800">
                          {plan.frequency_per_week}x/sem
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 space-y-2 border-t border-forest-800/10 pt-8">
                      <p className="font-body text-sm uppercase tracking-[0.08em] text-forest-800 font-semibold">
                        O que inclui:
                      </p>
                      <ul className="space-y-2 text-sm text-forest-800">
                        <li className="flex items-start gap-2">
                          <span className="text-forest-800 mt-0.5 font-semibold">
                            +
                          </span>
                          <span>
                            Técnica específica do Método Renata França
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-forest-800 mt-0.5 font-semibold">
                            +
                          </span>
                          <span>
                            Produtos premium da marca (experiência do Spa RF)
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-forest-800 mt-0.5 font-semibold">
                            +
                          </span>
                          <span>Acompanhamento personalizado</span>
                        </li>
                        {!isOuro && (
                          <li className="flex items-start gap-2">
                            <span className="text-forest-800 mt-0.5 font-semibold">
                              +
                            </span>
                            <span>Tempo de massagem (Sessões mais longas)</span>
                          </li>
                        )}
                      </ul>
                    </div>

                    <a
                      href={AGENDAR_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`mt-8 inline-block rounded-full border-2 bg-forest-800 px-6 py-3 font-body text-sm font-semibold text-cream-50 transition-all hover:bg-forest-800/90 hover:shadow-lg ${
                        isOuro ? "border-caramel-500" : "border-sage-600"
                      }`}
                    >
                      Quero conhecer o {plan.name}
                    </a>
                  </div>
                </LayerReveal>
              );
            })}
          </div>

          <p className="mt-10 text-center font-body text-sm text-cream-50 font-semibold">
            Valores sob consulta — entre em contato para conhecer as
            possibilidades de cada plano
          </p>
        </div>
      </section>

      {/* Depoimento em destaque */}
      {isabelaTestimonial && (
        <PullQuote
          quote={isabelaTestimonial.body!}
          author={isabelaTestimonial.customer_name}
          className="bg-cream-50"
        />
      )}

      {/* Galeria ampliada */}
      <section className="w-full bg-forest-800/5 px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <LayerReveal className="mb-12">
            <SectionNumeral n={5} label="Galeria" />
            <h2 className="mt-4 font-display text-4xl text-forest-800">
              Momentos do Home Spa
            </h2>
          </LayerReveal>

          <BentoGallery
            items={GALLERY_ITEMS}
            categories={["atendimento", "ambiente", "retrato", "detalhe"]}
          />
        </div>
      </section>

      {/* Área de atendimento + CTA final */}
      <section className="mx-auto w-full max-w-4xl px-6 py-20">
        <LayerReveal className="mb-12 text-center">
          <SectionNumeral n={6} label="Área de atendimento" />
          
          <p className="mx-auto mt-4 max-w-md font-body text-base text-forest-800">
            Atendimento Home Spa em São José dos Campos, Jacareí, Caçapava,
            Taubaté, Pindamonhangaba, Campos do Jordão e São Paulo e região.
          </p>
          <h2 className="mt-4 font-display text-3xl text-forest-800">
            Pronto para começar?
          </h2>
        </LayerReveal>

        <div className="flex flex-wrap justify-center gap-4">
          <a
            href={AGENDAR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-full bg-sage-600 px-8 py-4 font-body text-sm font-semibold text-cream-50 transition-all hover:bg-forest-800 hover:shadow-lg"
          >
            Agendar Home Spa
          </a>
          <Link
            href="/agendar"
            className="inline-block rounded-full border-2 border-forest-800 px-8 py-4 font-body text-sm font-semibold text-forest-800 transition-all hover:border-sage-600 hover:bg-forest-800/5"
          >
            Agendar na Clínica
          </Link>
        </div>
      </section>
    </main>
  );
}
