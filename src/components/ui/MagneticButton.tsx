"use client";

import { useRef, type ReactNode, type ComponentProps } from "react";
import { motion, useReducedMotion } from "motion/react";

interface MagneticButtonProps extends ComponentProps<typeof motion.a> {
  children: ReactNode;
  /** Deslocamento máximo em pixels — mantém o efeito discreto, não "gamificado". */
  strength?: number;
}

/**
 * CTA com atração magnética sutil ao cursor — um toque premium discreto nos
 * botões de agendamento, sem competir com a elegância do brand book. Some
 * completamente com prefers-reduced-motion.
 */
export default function MagneticButton({
  children,
  strength = 10,
  className = "",
  ...anchorProps
}: MagneticButtonProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const shouldReduceMotion = useReducedMotion();

  function handleMouseMove(event: React.MouseEvent<HTMLAnchorElement>) {
    if (shouldReduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = event.clientX - (rect.left + rect.width / 2);
    const relY = event.clientY - (rect.top + rect.height / 2);
    ref.current.style.transform = `translate(${(relX / rect.width) * strength}px, ${(relY / rect.height) * strength}px)`;
  }

  function handleMouseLeave() {
    if (!ref.current) return;
    ref.current.style.transform = "translate(0px, 0px)";
  }

  return (
    <motion.a
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-block transition-transform duration-300 ease-out ${className}`}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
      {...anchorProps}
    >
      {children}
    </motion.a>
  );
}
