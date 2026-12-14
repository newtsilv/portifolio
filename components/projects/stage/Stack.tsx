"use client";

import type { PortfolioProject } from "../../../types/portfolio";
import { LinkButton, PropertiesTable } from "../../os/ui";
import { Reveal } from "./effects";
import SectionHeading from "./SectionHeading";

/** "Stack": tecnologias usadas e os botões de link (site e GitHub). */
export default function Stack({ project }: { project: PortfolioProject }) {
  return (
    <div className="px-5 py-10 md:px-12 md:py-12">
      <SectionHeading label="Stack" />
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Reveal>
          <ul className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-display text-2xl font-semibold text-navy md:text-4xl">
            {project.stack.map((item, i) => (
              <li key={item.value} className="flex items-baseline gap-x-4">
                {item.value}
                {i < project.stack.length - 1 ? (
                  <span aria-hidden className="font-normal text-sun-deep">
                    ·
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.15}>
          <PropertiesTable
            rows={project.stack.map((item) => ({
              label: item.label,
              value: item.value,
            }))}
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton href={project.liveUrl} variant="primary">
              Ver projeto
            </LinkButton>
            <LinkButton href={project.github}>GitHub</LinkButton>
          </div>
          {!project.liveUrl && !project.github ? (
            <p className="mt-3 text-xs font-semibold text-navy/50">
              Links em breve.
            </p>
          ) : null}
        </Reveal>
      </div>
    </div>
  );
}
