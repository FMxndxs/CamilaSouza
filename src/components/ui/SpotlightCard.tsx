"use client";

import { useRef, type ReactNode, type HTMLAttributes } from "react";

interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/**
 * Card com um brilho suave que acompanha o cursor — um toque premium discreto
 * (inspirado em padrões de "spotlight card" comuns em bibliotecas de UI atuais,
 * reimplementado aqui sem dependências novas). A cor é sage-600 em baixa
 * opacidade, coerente com a paleta do brand book — nunca chamativo.
 */
export default function SpotlightCard({
  children,
  className = "",
  ...divProps
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--spotlight-x", `${event.clientX - rect.left}px`);
    ref.current.style.setProperty("--spotlight-y", `${event.clientY - rect.top}px`);
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      className={`group relative overflow-hidden ${className}`}
      {...divProps}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(280px circle at var(--spotlight-x, 50%) var(--spotlight-y, 50%), rgba(110, 130, 93, 0.14), transparent 70%)",
        }}
        aria-hidden="true"
      />
      {children}
    </div>
  );
}
