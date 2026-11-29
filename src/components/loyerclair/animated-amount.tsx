"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { formatFCFA } from "@/lib/utils";

interface AnimatedAmountProps {
  value: number;
  isPercent?: boolean;
  /** Affiche un entier simple (compteurs) au lieu d'un montant FCFA. */
  currency?: boolean;
  className?: string;
  durationMs?: number;
  /** Démarre le comptage à la première entrée dans la zone visible. */
  startOnView?: boolean;
}

export function AnimatedAmount({
  value,
  isPercent = false,
  currency = true,
  className = "",
  durationMs = 850,
  startOnView = false,
}: AnimatedAmountProps) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [inView, setInView] = useState(!startOnView);
  // Pour les prix, la valeur réelle est le rendu SSR/fallback (sans JS) ; elle
  // ne devient animée qu'à l'entrée dans la section. Les autres compteurs
  // gardent leur comportement initial.
  const [display, setDisplay] = useState<number>(startOnView ? value : 0);

  useEffect(() => {
    if (!startOnView || prefersReducedMotion) {
      setInView(true);
      return;
    }
    const node = ref.current;
    if (!node || !("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        observer.disconnect();
      }
    }, { threshold: 0.3 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [startOnView, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplay(value);
      return;
    }
    if (!inView) return;

    let rafId = 0;
    setDisplay(0);
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, durationMs, prefersReducedMotion, inView]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {isPercent
        ? `${display} %`
        : currency
          ? formatFCFA(display)
          : new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(display)}
    </span>
  );
}
