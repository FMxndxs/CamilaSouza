import type { Metadata } from "next";
import ArchFrame from "@/components/ui/ArchFrame";
import ArchDivider from "@/components/ui/ArchDivider";
import ResponsivePicture from "@/components/ui/ResponsivePicture";
import { LayerReveal } from "@/components/ui/MotionPrimitives";

export const metadata: Metadata = {
  title: "Sobre Camila Souza",
  description:
    "Mais de 10 anos de estética, Pupila Premium do Método Renata França, especialista em pré e pós-operatório corporal e facial.",
};

export default function SobrePage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-6 py-16 md:grid-cols-2 md:py-24">
        <LayerReveal>
          <ArchFrame className="mx-auto w-full max-w-sm">
            <ResponsivePicture
              basePath="/img/sobre/sobre-01"
              alt="Retrato de Camila Souza"
              className="h-[520px] w-full object-cover"
              priority
            />
          </ArchFrame>
        </LayerReveal>

        <LayerReveal delay={0.1}>
          <p className="font-body text-sm uppercase tracking-[0.2em] text-sage-600">
            Sobre Camila
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-forest-800">
            Dez anos dedicados ao cuidado que transforma.
          </h1>
          <p className="mt-6 font-body text-base text-forest-800/80">
            Tenho 29 anos, sou mineira, falante e amo um bom cafezinho. Atuo
            na área da estética há mais de 10 anos e carrego comigo a missão
            de promover autoestima e bem-estar através do trabalho das minhas
            mãos, com o inconfundível Método Renata França.
          </p>
          <p className="mt-4 font-body text-base text-forest-800/80">
            Sou Pupila Premium certificada — o nível mais alto de formação no
            método, com especialização em pré e pós-operatório corporal e
            facial. Não se trata apenas de resultado estético: é construir um
            refúgio de bem-estar, um espaço onde cada cliente se sente
            acolhida e verdadeiramente cuidada.
          </p>
        </LayerReveal>
      </section>

      <ArchDivider className="mx-auto max-w-4xl px-6" />

      <section className="mx-auto w-full max-w-3xl px-6 py-16 text-center">
        <h2 className="font-display text-2xl text-forest-800">
          Formação &amp; Certificação
        </h2>
        <p className="mt-4 font-body text-sm text-forest-800/75">
          Pupila Premium do Método Renata França® — a distinção mais alta
          concedida a profissionais com domínio completo das técnicas do
          método, reconhecido como a drenagem linfática mais respeitada do
          Brasil.
        </p>
      </section>
    </main>
  );
}
