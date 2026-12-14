"use client";

import type { MouseEvent } from "react";
import type { PortfolioProject } from "../../../types/portfolio";
import { Reveal } from "./effects";

/** Rodapé da página do projeto: voltar ao desktop ou abrir o próximo. */
export default function EndOfFile({
  next,
  onBack,
  onNext,
}: {
  next?: PortfolioProject | undefined;
  onBack: (event: MouseEvent) => void;
  onNext: (target: PortfolioProject, event: MouseEvent) => void;
}) {
  return (
    <footer className="border-t border-line px-5 py-10 md:px-12 md:py-12">
      <Reveal>
        <p className="font-display text-2xl font-medium text-navy md:text-3xl">
          Fim por aqui :)
        </p>
      </Reveal>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <EndLink
          label="Voltar ao desktop"
          hint="Área de trabalho"
          onClick={onBack}
        />
        {next ? (
          <EndLink
            label={`Próximo: ${next.title}`}
            hint={`${next.type} · ${next.year}`}
            onClick={(event) => onNext(next, event)}
            primary
          />
        ) : null}
      </div>
    </footer>
  );
}

function EndLink({
  label,
  hint,
  onClick,
  primary = false,
}: {
  label: string;
  hint: string;
  onClick: (event: MouseEvent) => void;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group press flex items-center justify-between gap-4 rounded-2xl px-6 py-5 text-left transition-colors duration-200 ${
        primary
          ? "bg-royal text-paper hover:bg-navy"
          : "bg-mist text-navy hover:bg-sun-soft"
      }`}
    >
      <span>
        <span className="block font-display text-lg font-medium">{label}</span>
        <span className="mt-1 block text-xs font-semibold opacity-60">
          {hint}
        </span>
      </span>
      <span
        aria-hidden
        className="font-display text-3xl transition-transform duration-200 group-hover:translate-x-2"
      >
        →
      </span>
    </button>
  );
}
