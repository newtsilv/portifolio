"use client";

import { useState } from "react";
import { skillCategories, skills } from "../../data/portfolio";
import type { WindowState } from "../../lib/windowState";
import type { SkillCategory } from "../../types/portfolio";
import ManagedWindow from "../os/ManagedWindow";
import Icon from "../os/Icon";
import { StatusBar } from "../os/ui";

type Filter = SkillCategory | "all";

/**
 * Skills como "programas instalados": árvore de pastas à esquerda, lista de
 * softwares à direita. Sem barras de porcentagem.
 */
export default function SkillsApp({ win }: { win: WindowState }) {
  const [filter, setFilter] = useState<Filter>("all");
  const visible =
    filter === "all"
      ? skills
      : skills.filter((skill) => skill.category === filter);
  const path = filter === "all" ? "C:\\skills\\" : `C:\\skills\\${filter}\\`;

  const folders: { id: Filter; label: string }[] = [
    { id: "all", label: "skills" },
    ...skillCategories.map((category) => ({
      id: category.id,
      label: category.label,
    })),
  ];

  return (
    <ManagedWindow
      win={win}
      width={700}
      height={440}
      bodyClassName=""
      statusBar={
        <StatusBar items={[`${visible.length} programas instalados`, path]} />
      }
    >
      <div className="flex h-full flex-col md:flex-row">
        <nav
          aria-label="Pastas de skills"
          className="shrink-0 border-b border-line bg-mist/70 p-2.5 md:w-48 md:border-r md:border-b-0"
        >
          <p className="mb-1.5 hidden px-2 font-display text-xs font-medium text-navy/50 md:block">
            Pastas
          </p>
          <ul className="flex gap-1 overflow-x-auto md:flex-col">
            {folders.map((folder, i) => {
              const active = folder.id === filter;
              return (
                <li key={folder.id} className={i > 0 ? "md:pl-3" : ""}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(folder.id)}
                    className={`flex min-h-9 w-full items-center gap-2 rounded-xl px-2.5 text-sm font-semibold whitespace-nowrap transition-colors duration-150 ${
                      active
                        ? "bg-paper text-royal shadow-soft"
                        : "text-navy/70 hover:bg-paper/70"
                    }`}
                  >
                    <Icon name="folder" size={18} />
                    {i === 0 ? "todas" : folder.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="min-w-0 flex-1 overflow-auto p-4 md:p-5">
          <p className="mb-3 font-display text-lg font-medium text-navy">
            Programas instalados
          </p>
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="text-xs font-semibold text-navy/50">
                <th
                  scope="col"
                  className="border-b border-line px-2 pb-2 font-semibold"
                >
                  Nome
                </th>
                <th
                  scope="col"
                  className="hidden border-b border-line px-2 pb-2 font-semibold sm:table-cell"
                >
                  Descrição
                </th>
                <th
                  scope="col"
                  className="border-b border-line px-2 pb-2 font-semibold"
                >
                  Pasta
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((skill) => (
                <tr
                  key={skill.name}
                  className="transition-colors duration-150 hover:bg-sun-soft/60"
                >
                  <td className="border-b border-line/70 px-2 py-2.5">
                    <span className="flex items-center gap-2.5 font-bold text-navy">
                      <Icon name="app" size={20} />
                      {skill.name}
                    </span>
                  </td>
                  <td className="hidden border-b border-line/70 px-2 py-2.5 sm:table-cell">
                    {skill.note}
                  </td>
                  <td className="border-b border-line/70 px-2 py-2.5 font-mono text-xs text-navy/70">
                    <span className="rounded-full bg-sky px-2 py-0.5 text-royal">
                      {skill.category}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </ManagedWindow>
  );
}
