import { StaggerGroup } from "@/components/ui/MotionPrimitives";

const STATS = [
  { value: "+10 Mil", label: "Atendimentos realizados" },
  { value: "+10 Anos", label: "De experiência" },
  { value: "+5 Mil", label: "Avaliações no Google" },
  { value: "1ª Sessão", label: "Já com resultados visíveis" },
];

/**
 * Faixa de números expressivos — prova social rápida, usada logo após o
 * hero da home e em /sobre.
 */
export default function StatBand({ className = "" }: { className?: string }) {
  return (
    <section className={`border-y border-sand-200 bg-gradient-to-b from-cream-50 via-sand-200/30 to-cream-50 py-16 ${className}`}>
      <StaggerGroup className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 text-center md:grid-cols-4">
        {STATS.map((stat) => (
          <div key={stat.label}>
            <p className="font-display text-3xl font-semibold text-forest-800 md:text-4xl">
              {stat.value}
            </p>
            <p className="mt-2 font-body text-sm uppercase tracking-[0.08em] font-semibold text-forest-800">
              {stat.label}
            </p>
          </div>
        ))}
      </StaggerGroup>
    </section>
  );
}
