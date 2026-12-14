"use client";

import {
  motion,
  useDragControls,
  useMotionValue,
  type MotionStyle,
} from "framer-motion";
import {
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { FREE_WINDOWS_QUERY, useMediaQuery } from "../../lib/useMediaQuery";
import type { IconName } from "../../types/portfolio";
import Icon from "./Icon";

export type OsWindowVariant = "default" | "tool" | "dialog";

export type OsWindowProps = {
  title: string;
  icon: IconName;
  children: ReactNode;
  /** Linha logo abaixo da barra de título (menus, abas...). */
  menu?: ReactNode;
  /** Rodapé (normalmente uma <StatusBar />). */
  statusBar?: ReactNode;
  /** Largura em px a partir do tablet. */
  width?: number;
  /** Altura fixa em px no desktop (senão cresce com o conteúdo). */
  height?: number;
  /** Posição inicial no desktop (>= 1024px). */
  position?: { x: number; y: number };
  variant?: OsWindowVariant;
  focused?: boolean;
  zIndex?: number;
  minimized?: boolean;
  maximized?: boolean;
  onFocus?: () => void;
  onClose?: () => void;
  onMinimize?: () => void;
  onMaximize?: () => void;
  /** Só tem efeito em telas >= 1024px. */
  draggable?: boolean;
  dragConstraints?: RefObject<HTMLElement | null>;
  /** Move o foco do teclado para a janela quando ela abre. */
  autoFocus?: boolean;
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
  bodyClassName?: string;
};

/**
 * Janela do "Newt OS".
 *
 * O layout responsivo fica todo no CSS (sem pulo na hidratação):
 * - celular: ocupa a tela abaixo da barra do topo, sem arraste;
 * - tablet: centralizada, sem arraste;
 * - desktop: posicionada, arrastável pela barra de título.
 */
export default function OsWindow({
  title,
  icon,
  children,
  menu,
  statusBar,
  width = 640,
  height,
  position = { x: 160, y: 32 },
  variant = "default",
  focused = true,
  zIndex,
  minimized = false,
  maximized = false,
  onFocus,
  onClose,
  onMinimize,
  onMaximize,
  draggable = true,
  dragConstraints,
  autoFocus = false,
  onKeyDown,
  bodyClassName,
}: OsWindowProps) {
  const titleId = useId();
  const ref = useRef<HTMLElement>(null);
  const isFree = useMediaQuery(FREE_WINDOWS_QUERY);
  const canDrag = draggable && isFree && !maximized;

  const dragControls = useDragControls();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const savedOffset = useRef({ x: 0, y: 0 });

  // Maximizada ou em tela menor: zera o deslocamento do arraste (e guarda
  // para devolver a janela ao lugar quando restaurar).
  useEffect(() => {
    if (!isFree || maximized) {
      if (maximized) savedOffset.current = { x: x.get(), y: y.get() };
      x.set(0);
      y.set(0);
    } else {
      x.set(savedOffset.current.x);
      y.set(savedOffset.current.y);
    }
  }, [isFree, maximized, x, y]);

  useEffect(() => {
    if (autoFocus) ref.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  function handleTitlePointerDown(event: PointerEvent) {
    onFocus?.();
    if (canDrag) dragControls.start(event);
  }

  // Variáveis CSS lidas pelas classes de layout (ver layoutClass).
  const style = {
    x,
    y,
    ...(zIndex !== undefined ? { zIndex } : {}),
    "--w": `${width}px`,
    "--x": `${position.x}px`,
    "--y": `${position.y}px`,
    ...(height ? { "--h": `${height}px` } : {}),
  } as MotionStyle;

  return (
    <motion.section
      ref={ref}
      role="dialog"
      aria-modal={false}
      aria-labelledby={titleId}
      tabIndex={-1}
      className={`group/window fixed flex flex-col overflow-hidden bg-paper ring-1 ring-navy/8 transition-shadow duration-300 focus-visible:outline-none ${layoutClass(
        variant,
        maximized,
        Boolean(height),
      )} ${focused ? "shadow-lift" : "shadow-soft"} ${minimized ? "hidden" : ""}`}
      style={style}
      initial={{ opacity: 0, scale: 0.94, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{
        opacity: 0,
        scale: 0.96,
        y: 8,
        transition: { duration: 0.14, ease: "easeIn" },
      }}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
      drag={canDrag}
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0}
      {...(dragConstraints ? { dragConstraints } : {})}
      onPointerDownCapture={onFocus}
      onFocusCapture={onFocus}
      onKeyDown={onKeyDown}
    >
      <header
        className={`flex shrink-0 touch-none items-center gap-2.5 border-b border-line py-2 pr-2 pl-3.5 select-none ${
          canDrag ? "cursor-grab active:cursor-grabbing" : ""
        }`}
        onPointerDown={handleTitlePointerDown}
        onDoubleClick={onMaximize}
      >
        <Icon
          name={icon}
          size={20}
          className={`transition-opacity duration-200 ${focused ? "" : "opacity-50"}`}
        />
        <h2
          id={titleId}
          className={`min-w-0 flex-1 truncate font-display text-[15px] leading-none font-medium transition-colors duration-200 ${
            focused ? "text-navy" : "text-navy/45"
          }`}
        >
          {title}
        </h2>
        <div
          className="flex items-center gap-1.5"
          onPointerDown={(event) => event.stopPropagation()}
        >
          {onMinimize ? (
            <TitleButton
              label={`Minimizar ${title}`}
              onClick={onMinimize}
              glyph="minimize"
            />
          ) : null}
          {onMaximize ? (
            <TitleButton
              label={maximized ? `Restaurar ${title}` : `Maximizar ${title}`}
              onClick={onMaximize}
              glyph={maximized ? "restore" : "maximize"}
              className="hidden md:grid"
            />
          ) : null}
          {onClose ? (
            <TitleButton
              label={`Fechar ${title}`}
              onClick={onClose}
              glyph="close"
            />
          ) : null}
        </div>
      </header>

      {menu}

      <div
        className={`min-h-0 flex-1 overflow-auto ${bodyClassName ?? "p-5 md:p-6"}`}
      >
        {children}
      </div>

      {statusBar}
    </motion.section>
  );
}

/** Classes de posição/tamanho por variante e estado (ver comentário acima). */
function layoutClass(
  variant: OsWindowVariant,
  maximized: boolean,
  fixedHeight: boolean,
) {
  if (variant === "dialog") {
    return "rounded-3xl top-[calc(50%+var(--bar-h)/2)] left-1/2 w-[min(var(--w),calc(100vw-2rem))] max-h-[calc(100dvh-var(--bar-h)-2rem)] -translate-x-1/2 -translate-y-1/2";
  }

  const mobile =
    "inset-x-2 top-[calc(var(--bar-h)+0.5rem)] bottom-2 rounded-3xl md:rounded-2xl";

  if (maximized) {
    return `${mobile} md:left-3 md:right-3 md:top-[calc(var(--bar-h)+0.75rem)] md:bottom-3`;
  }

  const tablet =
    "md:inset-auto md:top-[calc(var(--bar-h)+4vh)] md:left-1/2 md:w-[min(var(--w),calc(100vw-3rem))] md:-translate-x-1/2 md:max-h-[calc(100dvh-var(--bar-h)-8vh)]";
  const desktop = `lg:top-[calc(var(--bar-h)+var(--y))] lg:left-[var(--x)] lg:w-[min(var(--w),calc(100vw-var(--x)-1.5rem))] lg:translate-x-0 lg:max-h-[calc(100dvh-var(--bar-h)-var(--y)-1.5rem)] ${
    fixedHeight ? "lg:h-[var(--h)]" : ""
  }`;

  return `${mobile} ${tablet} ${desktop}`;
}

type Glyph = "minimize" | "maximize" | "restore" | "close";

const GLYPHS: Record<Glyph, ReactNode> = {
  minimize: <path d="M3.5 6h5" />,
  maximize: <path d="M3.5 3.5h5v5h-5z" />,
  restore: <path d="M3 5h4v4H3zM5 5V3h4v4H7" />,
  close: <path d="m3.5 3.5 5 5m0-5-5 5" />,
};

/** Cor de cada botão: amarelo, azul claro e azul. */
const TONES: Record<Glyph, string> = {
  minimize: "bg-sun text-navy",
  maximize: "bg-sky text-royal",
  restore: "bg-sky text-royal",
  close: "bg-royal text-paper",
};

function TitleButton({
  label,
  onClick,
  glyph,
  className,
}: {
  label: string;
  onClick: () => void;
  glyph: Glyph;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      onDoubleClick={(event) => event.stopPropagation()}
      className={`press grid h-7 w-7 place-items-center rounded-full ${TONES[glyph]} hover:brightness-105 md:h-[18px] md:w-[18px] ${className ?? ""}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 12 12"
        className="h-3 w-3 transition-opacity duration-150 md:h-2.5 md:w-2.5 md:opacity-0 md:group-hover/window:opacity-100 md:group-focus-within/window:opacity-100"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {GLYPHS[glyph]}
      </svg>
    </button>
  );
}
