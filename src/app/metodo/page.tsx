import type { Metadata } from "next";
import ArchFrame from "@/components/ui/ArchFrame";
import ResponsivePicture from "@/components/ui/ResponsivePicture";
import { LayerReveal, StaggerGroup } from "@/components/ui/MotionPrimitives";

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
    name: "Drenagem Linfática",
    description:
      "Reduz edemas, ativa a circulação sanguínea e potencializa o sistema linfático — a base de qualquer protocolo pré e pós-operatório seguro.",
  },
  {
    name: "Miracle Face",
    description:
      "Drenagem e técnicas faciais para desinchar, tonificar e devolver luminosidade à pele, com toque leve e resultado visível.",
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
          <p className="font-body text-sm uppercase tracking-[0.2em] text-sage-600">
            Método Renata França
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-forest-800">
            A técnica mais reconhecida do Brasil, com o toque de Camila.
          </h1>
          <p className="mt-6 font-body text-base text-forest-800/80">
            Uma massagem de alto padrão, diferenciada de qualquer outra que já
            exista — conhecida entre as celebridades e reconhecida
            internacionalmente pela precisão e pelos resultados sentidos
            desde a primeira sessão.
          </p>
        </LayerReveal>

        <LayerReveal delay={0.1}>
          <ArchFrame className="mx-auto w-full max-w-sm">
            <ResponsivePicture
              basePath="/img/metodo/metodo-01"
              alt="Camila Souza aplicando o Método Renata França"
              className="h-[440px] w-full object-cover"
            />
          </ArchFrame>
        </LayerReveal>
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
              <h3 className="font-display text-xl text-sage-600">
                {technique.name}
              </h3>
              <p className="mt-3 font-body text-sm text-forest-800/75">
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
          <ul className="mt-6 flex flex-wrap justify-center gap-3 font-body text-sm text-forest-800/80">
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
