"use client";

import type { PortfolioProject } from "../../../types/portfolio";
import { Reveal } from "./effects";
import SectionHeading from "./SectionHeading";

/** "Funcionalidades": lista em duas colunas, vinda de `project.features`. */
export default function Features({ project }: { project: PortfolioProject }) {
  return (
    <div className="px-5 py-10 md:px-12 md:py-12">
      <SectionHeading label="Funcionalidades" />
      <ul className="mt-6 grid gap-x-10 sm:grid-cols-2">
        {project.features.map((feature, i) => (
          <li key={feature}>
            <Reveal
              y={20}
              delay={i * 0.05}
              className="group flex items-center gap-3 border-b border-line/70 py-3.5"
            >
              <span
                aria-hidden
                className="h-2 w-2 shrink-0 rounded-full bg-sky transition-all duration-300 ease-[var(--ease-spring)] group-hover:scale-150 group-hover:bg-sun"
              />
              <span className="font-display text-lg text-navy transition-transform duration-300 group-hover:translate-x-1">
                {feature}
              </span>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}
