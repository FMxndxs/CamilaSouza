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
      <section className="relative min-h-[600px] w-full overflow-hidden bg-forest-800 md:min-h-[720px]">
        <ResponsivePicture
          basePath="/img/sobre/dsc01177"
          alt="Retrato de Camila Souza"
          className="absolute inset-0 h-full w-full object-cover object-[center_15%]"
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
          <h2 className="font-display text-2xl text-center text-forest-800">Sobre Camila</h2>
          <p className="mt-6 font-body text-lg font-medium text-forest-800">
            Camila Souza é esteticista e especialista em entregar resultados,
            com mais de 12 anos de experiência e +15.000 atendimentos
            realizados em São José dos Campos e região.
          </p>
          <p className="mt-4 font-body text-lg font-medium text-forest-800">
            Em 2018, tornou-se Pupila Premium, formada e certificada pelo
            Método Renata França®, consolidando sua expertise em massagens de
            alta performance e resultados imediatos.
          </p>
          <p className="mt-4 font-body text-lg font-medium text-forest-800">
            Sua trajetória é marcada por refinamento técnico, precisão e
            excelência, aliando conhecimento, sensibilidade e personalização
            em cada atendimento.
          </p>
          <p className="mt-4 font-body text-lg font-medium text-forest-800">
            Hoje, como Expert em Home Spa, Camila transforma a massagem em
            uma experiência completa de bem-estar e sofisticação — da
            preparação do ambiente à escolha das técnicas, manobras e
            produtos.
          </p>
          <p className="mt-4 font-body text-lg font-medium text-forest-800">
            Porque, para ela, o verdadeiro luxo está nos detalhes!
          </p>
          <p className="mt-4 font-body text-lg font-medium text-forest-800">
            Mais do que um atendimento, uma experiência cuidadosamente
            pensada para proporcionar tempo de qualidade, cuidado genuíno e
            bem-estar em alto padrão.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <span className="rounded-full border border-caramel-500 px-4 py-1.5 font-body text-xs font-semibold uppercase tracking-[0.15em] text-forest-800">
              Pupila Premium Renata França
            </span>
            <span className="rounded-full border border-caramel-500 px-4 py-1.5 font-body text-xs font-semibold uppercase tracking-[0.15em] text-forest-800">
              Pré e Pós-Operatório
            </span>
          </div>

          <p className="mt-8 text-center font-display text-xl italic leading-relaxed text-forest-800">
            &ldquo;Cada sessão é pensada para o seu corpo — porque resultado
            de verdade começa com cuidado individualizado.&rdquo;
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
