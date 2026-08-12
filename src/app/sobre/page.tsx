import type { Metadata } from "next";
import ArchDivider from "@/components/ui/ArchDivider";
import ResponsivePicture from "@/components/ui/ResponsivePicture";
import StatBand from "@/components/ui/StatBand";
import { LayerReveal } from "@/components/ui/MotionPrimitives";

export const metadata: Metadata = {
  title: "Sobre mim",
  description:
    "Mais de 10 anos de estética dedicados ao resultado que você merece",
};

export default function SobrePage() {
  return (
    <main className="flex flex-1 flex-col">
      {/* Hero — foto de fundo com scrim inferior, título sobre a imagem */}
      <section className="relative min-h-[600px] w-full overflow-hidden md:min-h-[720px]">
        <ResponsivePicture
          basePath="/img/sobre/dsc01114"
          alt="Camila Souza no ambiente de trabalho — foto provisória"
          className="absolute inset-0 h-full w-full object-cover object-[center_10%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-800/95 via-forest-800/45 to-transparent" />
        <div className="absolute inset-0 flex items-end px-6 pb-28 md:px-10 md:pb-36">
          <LayerReveal className="max-w-lg">
            <p className="font-body text-sm font-semibold uppercase tracking-[0.2em] text-caramel-500">
              Sobre Camila
            </p>
            <h1 className="mt-4 font-display text-3xl leading-[1.15] text-cream-50 md:text-4xl lg:text-5xl">
              Mais de 10 anos de estética dedicados ao resultado que você
              merece
            </h1>
          </LayerReveal>
        </div>
      </section>

      <section className="mx-auto w-full max-w-3xl px-6 py-16">
        <LayerReveal>
          <h2 className="font-display text-2xl text-center text-forest-800">Quem sou eu?</h2>
          <p className="font-body text-lg font-medium text-forest-800">
            Acredito que o bem-estar e o cuidado são essenciais, e que a
            técnica Miracle Touch é uma arte que vai além da técnica. Tenho 31
            anos, sou mineira, falante e amo um bom cafezinho — atuo na área
            da estética há mais de 10 anos com a missão de construir um
            verdadeiro refúgio de bem-estar: um espaço, físico e mental, onde
            cada cliente se sente acolhida, compreendida e totalmente cuidada
            de forma genuína.
          </p>
          <p className="mt-4 font-body text-lg font-medium text-forest-800">
            Não se trata apenas de resultados estéticos ou relaxamento
            pontual, mas de uma experiência que nutre o corpo e a mente com
            uma abordagem autêntica e profissional — com o inconfundível
            Método Renata França e a certificação de Pupila Premium, o nível
            mais alto de formação no método.
          </p>
        </LayerReveal>
      </section>

      <StatBand />

      {/* Fotos distribuídas */}
      <section className="mx-auto w-full max-w-6xl px-6 py-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <LayerReveal>
            <ResponsivePicture
              basePath="/img/sobre/dsc01117"
              alt="Camila Souza no ambiente de trabalho"
              className="aspect-[2/3] w-full rounded-2xl object-cover"
            />
          </LayerReveal>
          <LayerReveal delay={0.1}>
            <ResponsivePicture
              basePath="/img/sobre/dsc01137"
              alt="Camila Souza em atendimento"
              className="aspect-[2/3] w-full rounded-2xl object-cover"
            />
          </LayerReveal>
        </div>
      </section>

      <ArchDivider className="mx-auto max-w-4xl px-6" />

      <section className="mx-auto w-full max-w-3xl px-6 py-16 text-center">
        <h2 className="font-display text-2xl text-forest-800">
          Formação &amp; Certificação
        </h2>
        <p className="mt-4 font-body text-base text-forest-800">
          Pupila Premium do Método Renata França® — a distinção mais alta
          concedida a profissionais com domínio completo das técnicas do
          método, reconhecido como a drenagem linfática mais respeitada do
          Brasil.
        </p>
      </section>
    </main>
  );
}
