interface ArchDividerProps {
  className?: string;
}

/**
 * Divisor de seção — eco discreto do arco em forma de horizonte curvo,
 * em vez de uma linha reta genérica.
 */
export default function ArchDivider({ className = "" }: ArchDividerProps) {
  return (
    <svg
      viewBox="0 0 400 24"
      preserveAspectRatio="none"
      className={`h-6 w-full text-caramel-500 ${className}`}
      aria-hidden="true"
    >
      <path
        d="M0 2 Q200 26 400 2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
