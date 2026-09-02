"use client";

import { useRef, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

const EASE_REFUGIO = [0.16, 1, 0.3, 1] as const;

interface LayerRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

/**
 * Revelação lenta ao rolar a página — pensada para as fotos de pré/pós-operatório
 * e tratamentos faciais se revelarem com suavidade, como pede o brand book.
 * Respeita prefers-reduced-motion.
 */
export function LayerReveal({ children, className = "", delay = 0, yOffset = 24 }: LayerRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-10% 0px" });
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: yOffset }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: yOffset }}
      transition={{ duration: 0.8, ease: EASE_REFUGIO, delay }}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps {
  children: ReactNode[];
  className?: string;
  itemClassName?: string;
  staggerDelay?: number;
}

/**
 * Agrupa filhos e revela-os em cascata suave (cards de serviço, credenciais).
 * Respeita prefers-reduced-motion.
 */
export function StaggerGroup({
  children,
  className = "",
  itemClassName = "",
  staggerDelay = 0.12,
}: StaggerGroupProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return (
      <div className={className}>
        {children.map((child, i) => (
          <div key={i} className={itemClassName}>
            {child}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={className}>
      {children.map((child, i) => (
        <LayerReveal key={i} className={itemClassName} delay={i * staggerDelay}>
          {child}
        </LayerReveal>
      ))}
    </div>
  );
}
