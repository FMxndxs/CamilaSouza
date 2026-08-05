interface SectionNumeralProps {
  n: number;
  label?: string;
}

/**
 * Pequeno rótulo editorial de número de seção.
 * Renderiza "01 —" ou "01 — O Método" em font-wordmark, caramel-500.
 */
export default function SectionNumeral({ n, label }: SectionNumeralProps) {
  const num = String(n).padStart(2, "0");
  const text = label ? `${num} — ${label}` : `${num} —`;

  return (
    <p className="font-wordmark text-sm uppercase tracking-[0.2em] text-caramel-500">
      {text}
    </p>
  );
}
