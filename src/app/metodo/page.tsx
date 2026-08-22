import type { Metadata } from "next";
import Link from "next/link";
import ResponsivePicture from "@/components/ui/ResponsivePicture";
import SectionNumeral from "@/components/ui/SectionNumeral";
import MagneticButton from "@/components/ui/MagneticButton";
import { LayerReveal, StaggerGroup } from "@/components/ui/MotionPrimitives";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5512988578076";
const AGENDAR_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Olá, Camila! Gostaria de agendar uma avaliação da Pupila Premium.",
)}`;

export const metadata: Metadata = {
  title: "O Método Renata França",
  description:
    "Miracle Touch, Miracle Face, Modeladora, Relaxante e Drenagem Linfática — conheça as técnicas do Método Renata França aplicadas por Camila Souza.",
};

const HIGHLIGHTS = [
  "Referência em resultado",
  "Excelência em técnica",
  "Atendimento personalizado",
];

const CREDENTIALS = [
  "Treinamento oficial com a própria Renata França (CEO do método)",
  "Prova prática — aprovação obrigatória para habilitação",
  "Selo de qualidade na entrega de resultado imediato",
  "Reconhecimento e credibilidade",
  "Pupila Premium — destaque dentro da rede de terapeutas habilitadas®",
  "Especialização em pré e pós-operatório corporal e facial",
  "8 anos atuando na marca Método Renata França",
  "+12 anos de experiência e vivência na prática",
  "Atendimento individualizado e personalizado",
];

const OTHER_SERVICES = {
  "Tratamento corporal": [
    { name: "Atendimento para gestante", slug: "atendimento-gestante" },
    { name: "Tratamento para linfedema e lipedema", slug: "linfedema-lipedema" },
    { name: "Pós-Operatório", slug: "pos-operatorio" },
    { name: "Ventosaterapia", slug: "ventosaterapia" },
  ],
  "Tratamentos faciais": [
    { name: "Limpeza de pele", slug: "limpeza-de-pele" },
    { name: "Peeling de diamante", slug: "peeling-de-diamante" },
    { name: "Microagulhamento", slug: "microagulhamento" },
    { name: "Máscara Led", slug: "mascara-led" },
  ],
};

const TECHNIQUES = [
  {
    name: "Miracle Touch",
    description:
      "Técnica de massagem com resultado real. Promove lipoescultura manual imediata, músculos mais definidos e pele uniforme. É o mix que une a drenagem linfática com a massagem modeladora na mesma sessão — um protocolo intenso, preciso e eficaz na definição corporal.",
  },
  {
    name: "Miracle Face",
    description:
      "Massagem facial com efeito de lifting imediato, que desincha, acentua as formas do rosto e promove revitalização natural. Drena inchaços e devolve contorno ao rosto — eliminando papada, bolsas nos olhos e linhas finas de expressão — com manobras de drenagem e modeladora que entregam um resultado tão especial quanto a versão corporal.",
  },
  {
    name: "Drenagem Linfática",
    description:
      "Reduz edemas, ativa a circulação sanguínea e potencializa o sistema linfático, trazendo leveza, redução de medidas e bem-estar geral. É a base de um pré e pós-operatório eficaz — indicada também para grávidas e para quem tem lipedema ou inchaço excessivo.",
  },
  {
    name: "Relaxante",
    description:
      "A massagem relaxante do Método Renata França promove um relaxamento profundo. Com movimentos de alongamento, devolve equilíbrio para o corpo e a mente, aliviando dores musculares e proporcionando uma sensação imediata de leveza e bem-estar.",
  },
  {
    name: "Modeladora",
    description:
      "Técnica que aplica movimentos vigorosos, rápidos e firmes por todo o corpo. Amassamento, pinçamento e deslizamento são algumas das manobras que dão novas formas ao corpo e garantem uma silhueta mais curvilínea.",
  },
];

const RESULTS = [
  "Resultado imediato",
  "Reduz edemas",
  "Ativa a circulação sanguínea",
  "Potencializa o sistema linfático",
  "Reduz celulite",
  "Cintura modelada",
  "Sensação de leveza",
];

export default function MetodoPage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-6 py-16 md:grid-cols-2">
        <LayerReveal>
          <p className="font-body text-sm uppercase tracking-[0.2em] font-semibold text-forest-800">
            Método Renata França
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-forest-800">
            A técnica mais reconhecida do Brasil, com o toque especial de Camila.
          </h1>
          <p className="mt-6 font-body text-base text-forest-800">
            O Método Renata França é uma técnica de massagem criada e
            patenteada pela brasileira Renata França, conhecida como a
            massagem que revolucionou a estética — se destaca entre as
            massagens convencionais porque foi criada para ser única. Conta
            com manobras exclusivas, ritmo mais acelerado, pressão firme e
            garante resultado imediato logo nas primeiras sessões. A massagem
            Miracle Touch (toque milagroso) ficou reconhecida
            internacionalmente — no mundo das celebridades é a mais
            desejada, tornando-se o carro-chefe do método.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {HIGHLIGHTS.map((highlight) => (
              <span
                key={highlight}
                className="rounded-full border border-sage-600 px-4 py-1.5 font-body text-xs font-semibold uppercase tracking-[0.12em] text-forest-800"
              >
                {highlight}
              </span>
            ))}
          </div>
        </LayerReveal>

        <LayerReveal delay={0.1}>
          <ResponsivePicture
            basePath="/img/metodo/metodo-02"
            alt="Camila Souza aplicando o Método Renata França"
            className="aspect-[2/3] w-full max-w-md mx-auto rounded-2xl object-cover"
          />
        </LayerReveal>
      </section>

      {/* Pupila Premium Renata França */}
      <section className="w-full bg-sage-600 py-24 text-cream-50">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 md:grid-cols-2">
          <LayerReveal>
            <ResponsivePicture
              basePath="/img/metodo/foto-formacao-Dp8y5Y9Y"
              alt="Camila Souza, Pupila Premium Renata França"
              className="h-[600px] w-full rounded-2xl object-contain"
            />
          </LayerReveal>

          <LayerReveal delay={0.1}>
            <p className="font-body text-sm uppercase tracking-[0.2em] font-semibold">
              Formação & Certificação
            </p>
            <h2 className="mt-4 font-display text-3xl leading-tight md:text-4xl">
              Pupila Premium Renata França
            </h2>
            <p className="mt-6 font-body text-base text-cream-50">
              A distinção Pupila Premium é concedida às terapeutas que dominam
              com profundidade as técnicas do Método Renata França®.
            </p>

            <ul className="mt-8 space-y-4 font-body text-base text-cream-50">
              {CREDENTIALS.map((credential) => (
                <li key={credential} className="flex items-start gap-3">
                  <svg
                    className="mt-1 h-5 w-5 flex-shrink-0 text-caramel-500"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{credential}</span>
                </li>
              ))}
            </ul>

            <MagneticButton
              href={AGENDAR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-block rounded-full bg-caramel-500 px-8 py-3 font-body text-base font-semibold text-cream-50 transition-colors hover:bg-caramel-500/90"
            >
              Agendar Avaliação
            </MagneticButton>
          </LayerReveal>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 py-16">
        <h2 className="text-center font-display text-3xl text-forest-800">
          Tratamentos que transformam
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center font-body text-base text-forest-800">
          Cada técnica é aplicada com precisão do Método, de acordo com a
          necessidade de cada cliente e indicação. Resultado que você sente e
          vê desde a primeira sessão.
        </p>
        <StaggerGroup className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
          {TECHNIQUES.map((technique) => (
            <div
              key={technique.name}
              className="rounded-t-[2rem] border border-sand-200 bg-cream-50 p-8"
            >
              <h3 className="font-display text-xl text-forest-800">
                {technique.name}
              </h3>
              <p className="mt-3 font-body text-base text-forest-800">
                {technique.description}
              </p>
            </div>
          ))}
        </StaggerGroup>
      </section>

      <section className="bg-sand-200/50 py-16">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="font-display text-2xl text-forest-800">
            Benefícios sentidos na pele
          </h2>
          <ul className="mt-6 flex flex-wrap justify-center gap-3 font-body text-base text-forest-800">
            {RESULTS.map((result) => (
              <li
                key={result}
                className="rounded-full border border-sage-600/30 bg-cream-50 px-4 py-2"
              >
                {result}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 py-16">
        <h2 className="text-center font-display text-3xl text-forest-800">
          Outros serviços
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2">
          {Object.entries(OTHER_SERVICES).map(([category, items]) => (
            <div key={category}>
              <h3 className="font-body text-sm font-semibold uppercase tracking-[0.15em] text-forest-800">
                {category}
              </h3>
              <ul className="mt-4 space-y-2">
                {items.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/servicos/${item.slug}`}
                      className="font-body text-base text-forest-800 underline decoration-sage-600 decoration-2 underline-offset-4 transition-colors hover:text-sage-600"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
