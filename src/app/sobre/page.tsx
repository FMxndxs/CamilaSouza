import type { Metadata } from "next";
import ArchDivider from "@/components/ui/ArchDivider";
import ResponsivePicture from "@/components/ui/ResponsivePicture";
import StatBand from "@/components/ui/StatBand";
import { LayerReveal } from "@/components/ui/MotionPrimitives";

export const metadata: Metadata = {
  title: "Sobre Camila Souza",
  description:
    "Mais de 10 anos de estética, Pupila Premium do Método Renata França, especialista em pré e pós-operatório corporal e facial.",
};

export default function SobrePage() {
  return (
    <main className="flex flex-1 flex-col">
      {/* Hero — foto de fundo com scrim inferior, título sobre a imagem */}
      <section className="relative min-h-[480px] w-full overflow-hidden md:min-h-[560px]">
        <ResponsivePicture
          basePath="/img/sobre/sobre-01"
          alt="Retrato de Camila Souza — foto provisória, a ser substituída pelo álbum atual"
          className="absolute inset-0 h-full w-full object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-800/95 via-forest-800/45 to-transparent" />
        <div className="relative flex h-full items-end px-6 pb-10 md:pb-14">
          <LayerReveal className="max-w-xl">
            <p className="font-body text-sm uppercase tracking-[0.2em] text-caramel-500">
              Sobre Camila
            </p>
            <h1 className="mt-4 font-display text-4xl leading-tight text-cream-50 md:text-5xl">
              Um refúgio de bem-estar, construído com técnica e cuidado
              genuíno.
            </h1>
          </LayerReveal>
        </div>
        <p className="absolute bottom-3 right-4 font-body text-[10px] uppercase tracking-[0.1em] text-cream-50/70">
          Foto provisória — substituir pelo álbum atual
        </p>
      </section>

      <section className="mx-auto w-full max-w-3xl px-6 py-16">
        <LayerReveal>
          <p className="font-body text-lg font-medium text-forest-800">
            Acredito que o bem-estar e o cuidado são essenciais, e que a
            técnica Miracle Touch é uma arte que vai além da técnica. Tenho 29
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

      {/* Fotos distribuídas — placeholders do álbum atual */}
      <section className="mx-auto w-full max-w-6xl px-6 py-16">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <LayerReveal>
            <ResponsivePicture
              basePath="/img/sobre/sobre-02"
              alt="Camila Souza no ambiente de trabalho — foto provisória"
              className="h-[360px] w-full rounded-2xl object-cover"
            />
          </LayerReveal>
          <LayerReveal delay={0.1}>
            <ResponsivePicture
              basePath="/img/sobre/sobre-03"
              alt="Camila Souza em atendimento — foto provisória"
              className="h-[360px] w-full rounded-2xl object-cover"
            />
          </LayerReveal>
        </div>
        <p className="mt-3 text-center font-body text-xs uppercase tracking-[0.1em] text-forest-800/60">
          Fotos provisórias — substituir pelo álbum atual de fotos
        </p>
      </section>

      <ArchDivider className="mx-auto max-w-4xl px-6" />

      <section className="mx-auto w-full max-w-3xl px-6 py-16 text-center">
        <h2 className="font-display text-2xl text-forest-800">
          Formação &amp; Certificação
        </h2>
        <p className="mt-4 font-body text-sm text-forest-800/90">
          Pupila Premium do Método Renata França® — a distinção mais alta
          concedida a profissionais com domínio completo das técnicas do
          método, reconhecido como a drenagem linfática mais respeitada do
          Brasil.
        </p>
      </section>
    </main>
  );
}
