"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useStableReducedMotion } from "@/lib/motion";

/** Thin gradient bar at the top of the viewport that tracks scroll progress. */
export function ScrollProgress() {
  const reduced = useStableReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-gradient-to-r from-brand via-cyan to-aurora"
      style={{ scaleX: reduced ? scrollYProgress : scaleX }}
    />
  );
}
