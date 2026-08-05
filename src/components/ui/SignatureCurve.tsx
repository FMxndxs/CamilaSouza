"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

interface SignatureCurveProps {
  className?: string;
}

/**
 * Interpretação em SVG do símbolo do arco de Camila Souza (curvas que evocam
 * as letras S/C, envoltas por um arco que simboliza acolhimento e proteção —
 * ver public/img/brand/logo-02.png e docs/media-manifest.md). O traço se
 * desenha no scroll; com prefers-reduced-motion, aparece completo sem animação.
 */
export default function SignatureCurve({ className = "" }: SignatureCurveProps) {
  const ref = useRef<SVGSVGElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-10% 0px" });
  const shouldReduceMotion = useReducedMotion();

  const animate = shouldReduceMotion
    ? { pathLength: 1, opacity: 1 }
    : { pathLength: isInView ? 1 : 0, opacity: isInView ? 1 : 0.3 };

  const transition = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 1.4, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <svg
      ref={ref}
      viewBox="0 0 200 240"
      className={`h-full w-full ${className}`}
      aria-hidden="true"
    >
      {/* Arco externo — acolhimento e proteção */}
      <motion.path
        d="M10 230 V110 C10 50 50 10 100 10 C150 10 190 50 190 110 V230"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.3 }}
        animate={animate}
        transition={transition}
      />
      {/* Curva S/C interna — referência ao nome Camila Souza */}
      <motion.path
        d="M70 200 C40 190 40 150 70 140 C100 130 100 100 70 90 C110 80 130 110 130 140 C130 170 110 200 130 200"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.3 }}
        animate={animate}
        transition={{ ...transition, delay: shouldReduceMotion ? 0 : 0.3 }}
      />
    </svg>
  );
}
