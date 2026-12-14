"use client";

import { motion } from "framer-motion";
import { useStage } from "./effects";

/** Rótulo pequeno da seção, com um pontinho amarelo que surge. */
export default function SectionHeading({
  label,
  aside,
}: {
  label: string;
  aside?: string;
}) {
  const { containerRef } = useStage();
  return (
    <motion.div
      className="flex items-center gap-2"
      initial="hidden"
      whileInView="show"
      viewport={{ root: containerRef, once: true, amount: 0.6 }}
    >
      <motion.span
        aria-hidden
        className="h-2 w-2 rounded-full bg-sun"
        variants={{
          hidden: { scale: 0 },
          show: {
            scale: 1,
            transition: { type: "spring", stiffness: 500, damping: 15 },
          },
        }}
      />
      <motion.h2
        className="font-display text-sm font-medium text-navy/55"
        variants={{
          hidden: { opacity: 0, x: -8 },
          show: {
            opacity: 1,
            x: 0,
            transition: { duration: 0.4, delay: 0.05 },
          },
        }}
      >
        {label}
      </motion.h2>
      {aside ? (
        <motion.span
          className="ml-auto hidden text-xs text-navy/40 sm:inline"
          variants={{
            hidden: { opacity: 0 },
            show: { opacity: 1, transition: { delay: 0.4 } },
          }}
        >
          {aside}
        </motion.span>
      ) : null}
    </motion.div>
  );
}
