import type { Metadata } from "next";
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

const TECHNIQUES = [
  {
    name: "Miracle Touch",
    description:
      'Conhecida como a massagem "milagrosa", é uma técnica de alto padrão totalmente única, com pressão, ritmo e manobras exclusivas que entregam resultado imediato.',
  },
  {
    name: "Miracle Face",
    description:
      "Drenagem e técnicas faciais para desinchar, tonificar e devolver luminosidade à pele, com toque leve e resultado visível.",
  },
  {
    name: "Drenagem Linfática",
    description:
      "Reduz edemas, ativa a circulação sanguínea e potencializa o sistema linfático — a base de qualquer protocolo pré e pós-operatório seguro.",
  },
  {
    name: "Modeladora",
    description:
      "Manobras exclusivas de definição e contorno corporal, com resultado progressivo a cada sessão — cintura modelada, corpo leve.",
  },
  {
    name: "Relaxante",
    description:
      "Sessão focada em bem-estar e alívio de tensão, sem abandonar a técnica — porque cuidado de verdade também é sobre acolhimento.",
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
            Uma massagem de alto padrão, diferenciada de qualquer outra que já
            exista — conhecida entre as celebridades e reconhecida
            internacionalmente pela precisão e pelos resultados sentidos
            desde a primeira sessão.
          </p>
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
            <p className="mt-6 font-body text-base text-cream-50/90">
              A distinção Pupila Premium é concedida às esteticistas que dominam em profundidade todas as técnicas do Método Renata França — a drenagem linfática mais reconhecida do Brasil, criada pela especialista internacionalmente respeitada Renata França.
            </p>

            <ul className="mt-8 space-y-4 font-body text-base text-cream-50">
              <li className="flex items-start gap-3">
                <svg className="mt-1 h-5 w-5 flex-shrink-0 text-caramel-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>Formação completa pelo Método Renata França®</span>
              </li>
              <li className="flex items-start gap-3">
                <svg className="mt-1 h-5 w-5 flex-shrink-0 text-caramel-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>Certificação Pupila Premium — nível máximo de distinção</span>
              </li>
              <li className="flex items-start gap-3">
                <svg className="mt-1 h-5 w-5 flex-shrink-0 text-caramel-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>Especialização em pré e pós-operatório corporal e facial</span>
              </li>
              <li className="flex items-start gap-3">
                <svg className="mt-1 h-5 w-5 flex-shrink-0 text-caramel-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>+10 anos de prática clínica contínua</span>
              </li>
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
          As técnicas
        </h2>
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
    </main>
  );
}
