import { useId } from "react";

type FolderIconProps = {
  className?: string;
};

const SHEET_TRANSITION =
  "transition-transform duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)]";

/**
 * Pasta desenhada em SVG: fundo amarelo, folhas de papel que sobem no
 * hover (ou quando selecionada) e a frente azul.
 */
export default function FolderIcon({ className }: FolderIconProps) {
  const clipId = useId();

  return (
    <svg
      aria-hidden
      viewBox="0 0 64 56"
      className={`h-12 w-12 overflow-visible ${className ?? ""}`}
      strokeLinejoin="round"
    >
      {/* Fundo com a aba. */}
      <path
        d="M10 8 H22 Q25 8 27 11 L29 14 H54 Q60 14 60 20 V46 Q60 52 54 52 H10 Q4 52 4 46 V14 Q4 8 10 8 Z"
        fill="var(--color-sun)"
      />

      {/* As folhas ficam recortadas no fundo da pasta: escondidas, elas
          descem para trás da frente sem vazar por baixo. */}
      <clipPath id={clipId}>
        <rect x="-10" y="-30" width="84" height="80" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <g
          className={`translate-y-[30px] group-hover:translate-y-0 group-aria-pressed:translate-y-0 ${SHEET_TRANSITION}`}
        >
          <g className="rotate-[9deg] [transform-box:fill-box] [transform-origin:bottom]">
            <rect
              x="29"
              y="-6"
              width="26"
              height="36"
              rx="3"
              fill="var(--color-paper)"
              stroke="var(--color-sky)"
              strokeWidth="2"
            />
            <path
              d="M33 2 H50 M33 8 H46 M33 14 H50 M33 20 H44"
              stroke="var(--color-sky)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        </g>
        <g
          className={`translate-y-[32px] group-hover:translate-y-0 group-aria-pressed:translate-y-0 delay-50 ${SHEET_TRANSITION}`}
        >
          <g className="-rotate-[5deg] [transform-box:fill-box] [transform-origin:bottom]">
            <rect
              x="9"
              y="-3"
              width="28"
              height="36"
              rx="3"
              fill="var(--color-paper)"
              stroke="var(--color-sky)"
              strokeWidth="2"
            />
            <path
              d="M13 5 H32 M13 11 H28 M13 17 H32 M13 23 H26"
              stroke="var(--color-royal)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        </g>
      </g>

      {/* Frente inclinada. */}
      <path
        d="M11 24 H58 Q63 24 62 29 L58.5 48 Q57.5 53 52.5 53 H8 Q3 53 3.6 48 L6 29 Q6.6 24 11 24 Z"
        fill="var(--color-royal)"
      />
      <path
        d="M11 31 H22"
        stroke="var(--color-sun)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
