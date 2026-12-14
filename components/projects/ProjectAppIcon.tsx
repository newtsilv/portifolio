"use client";

import type { MouseEvent } from "react";
import {
  useIconActivation,
  type OpenOrigin,
} from "../../lib/useIconActivation";
import type { PortfolioProject, ProjectIcon } from "../../types/portfolio";

const ICON_COLORS: Record<
  ProjectIcon["color"],
  { bg: string; glyph: string; accent: string }
> = {
  royal: {
    bg: "var(--color-royal)",
    glyph: "var(--color-paper)",
    accent: "var(--color-sun)",
  },
  navy: {
    bg: "var(--color-sun)",
    glyph: "var(--color-navy)",
    accent: "var(--color-royal)",
  },
  sky: {
    bg: "var(--color-sky)",
    glyph: "var(--color-royal)",
    accent: "var(--color-sun)",
  },
};

/**
 * Ícone do "programa". Usa a imagem própria do projeto quando existir;
 * senão desenha um ícone arredondado com as iniciais.
 */
export function ProjectIconGraphic({
  icon,
  size = 48,
}: {
  icon: ProjectIcon;
  size?: number;
}) {
  if (icon.src) {
    return (
      <img
        src={icon.src}
        alt=""
        width={size}
        height={size}
        className="rounded-[22%]"
        draggable={false}
      />
    );
  }

  const colors = ICON_COLORS[icon.color];
  return (
    <svg aria-hidden viewBox="0 0 24 24" width={size} height={size}>
      <rect x="1" y="1" width="22" height="22" rx="6.5" fill={colors.bg} />
      <circle cx="18.2" cy="5.8" r="2" fill={colors.accent} />
      <text
        x="12"
        y="16"
        textAnchor="middle"
        fontSize="9"
        fontWeight="600"
        fill={colors.glyph}
        style={{ fontFamily: "var(--font-display)" }}
      >
        {icon.glyph}
      </text>
    </svg>
  );
}

/** Aplicativo dentro do explorador de Projetos. */
export default function ProjectAppIcon({
  project,
  selected,
  onSelect,
  onOpen,
  onContextMenu,
  onPrefetch,
  onNewTabClick,
}: {
  project: PortfolioProject;
  selected: boolean;
  onSelect: () => void;
  onOpen: (origin: OpenOrigin) => void;
  onContextMenu: (event: MouseEvent) => void;
  /** Hover: já baixa a página do projeto. */
  onPrefetch: () => void;
  /** Ctrl/Cmd + clique ou clique do meio (abre em nova aba). */
  onNewTabClick: (event: MouseEvent) => void;
}) {
  const activation = useIconActivation({ onSelect, onOpen });

  return (
    <button
      type="button"
      {...activation}
      onClickCapture={onNewTabClick}
      onAuxClick={onNewTabClick}
      onPointerEnter={onPrefetch}
      onContextMenu={onContextMenu}
      aria-pressed={selected}
      aria-label={`${project.title}, ${project.type}. Duplo clique ou Enter para abrir.`}
      className="group flex w-full flex-col items-center gap-2 rounded-2xl p-3 text-center transition-colors duration-150 hover:bg-navy/4 aria-pressed:bg-royal/8"
    >
      <span className="transition-transform duration-300 ease-[var(--ease-spring)] group-hover:-translate-y-1 group-hover:rotate-[-4deg] group-active:scale-95">
        <ProjectIconGraphic icon={project.icon} size={56} />
      </span>
      <span
        className={`rounded-full px-2 font-display text-[15px] leading-tight font-medium ${
          selected ? "bg-royal text-paper" : "text-navy"
        }`}
      >
        {project.title}
      </span>
      <span className="text-xs text-navy/50">{project.type}</span>
    </button>
  );
}
