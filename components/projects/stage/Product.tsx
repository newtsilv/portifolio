"use client";

import type { PortfolioProject } from "../../../types/portfolio";
import { Reveal, ShotWindow, WordReveal } from "./effects";
import SectionHeading from "./SectionHeading";
import { pad } from "./utils";

/**
 * "Produto": descrição que acende palavra por palavra e, se houver, os
 * módulos do produto (com uma imagem e a lista do que cada um faz).
 */
export default function Product({ project }: { project: PortfolioProject }) {
  return (
    <div className="px-5 py-10 md:px-12 md:py-12">
      <SectionHeading label="Produto" />
      <WordReveal
        text={project.description}
        className="mt-8 max-w-4xl font-display text-xl leading-[1.35] text-navy md:text-2xl"
      />

      {project.modules?.length ? (
        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-10">
          {project.modules.map((module, i) => {
            const shot =
              module.screenshot !== undefined
                ? project.screenshots[module.screenshot]
                : undefined;
            return (
              <div key={module.title}>
                {shot ? (
                  <ShotWindow image={shot} rotate={i % 2 === 0 ? -1.5 : 1.5} />
                ) : null}
                <Reveal className="mt-6" delay={0.1}>
                  <p className="flex items-baseline gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center self-center rounded-xl bg-sun font-display text-lg leading-none font-semibold text-navy">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="font-display text-lg font-medium text-navy md:text-xl">
                      {module.title}
                    </span>
                  </p>
                </Reveal>
                <ul className="mt-4">
                  {module.items.map((item, j) => (
                    <li key={item}>
                      <Reveal
                        y={0}
                        x={-16}
                        delay={0.15 + j * 0.06}
                        className="flex items-baseline gap-3 border-b border-line/70 py-2.5 text-base"
                      >
                        <span className="font-mono text-xs text-royal/70">
                          {pad(j + 1)}
                        </span>
                        {item}
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
