import type { ReactNode } from "react";

interface ArchFrameProps {
  children: ReactNode;
  className?: string;
  /** Aplica um zoom sutil na imagem ao passar o mouse — usar em galerias/cards clicáveis. */
  zoomOnHover?: boolean;
}

/**
 * Moldura em arco — o motivo assinatura do brand book de Camila Souza
 * (a composição "envolta por um arco que simboliza acolhimento e proteção").
 * Aplicada em retratos, cards de serviço e miniaturas de galeria. O anel sutil
 * e a sombra que se acentua no hover dão profundidade sem competir com a foto.
 */
export default function ArchFrame({
  children,
  className = "",
  zoomOnHover = false,
}: ArchFrameProps) {
  return (
    <div
      className={`group relative overflow-hidden shadow-[0_1px_2px_rgba(70,90,61,0.08)] ring-1 ring-forest-800/10 transition-shadow duration-500 ease-out hover:shadow-[0_18px_40px_-12px_rgba(70,90,61,0.35)] ${className}`}
      style={{ borderRadius: "50% 50% 0 0 / 26% 26% 0 0" }}
    >
      <div
        className={
          zoomOnHover
            ? "h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.06]"
            : "h-full w-full"
        }
      >
        {children}
      </div>
    </div>
  );
}
