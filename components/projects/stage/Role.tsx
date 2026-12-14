"use client";

import type { PortfolioProject } from "../../../types/portfolio";
import { Reveal, WordReveal } from "./effects";
import SectionHeading from "./SectionHeading";

/** "Meu papel": cargo no projeto, texto de participação e responsabilidades. */
export default function Role({ project }: { project: PortfolioProject }) {
  return (
    <div className="px-5 py-10 md:px-12 md:py-12">
      <SectionHeading label="Meu papel" />
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div>
          <Reveal>
            <p className="font-display text-2xl leading-tight font-medium text-royal md:text-3xl">
              {project.role}
            </p>
          </Reveal>
          <WordReveal
            text={project.participation}
            className="mt-4 font-display text-lg leading-snug text-navy md:text-xl"
          />
        </div>
        {project.responsibilities.length > 0 ? (
          <ul className="flex flex-wrap content-start gap-2">
            {project.responsibilities.map((item, i) => (
              <li key={item}>
                <Reveal
                  y={20}
                  delay={i * 0.05}
                  className="rounded-full bg-sky px-4 py-2 text-sm font-bold text-royal"
                >
                  {item}
                </Reveal>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
