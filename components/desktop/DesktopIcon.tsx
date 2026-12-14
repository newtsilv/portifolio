"use client";

import { animate, motion, useMotionValue } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { useIconActivation } from "../../lib/useIconActivation";
import { Tooltip } from "../os/ui";

type Point = { left: number; top: number };

type DesktopIconProps = {
  label: string;
  icon: ReactNode;
  /** Texto do tooltip (caminho do arquivo). */
  hint: string;
  selected: boolean;
  onSelect: () => void;
  onOpen: () => void;
  /** Hover/foco: o personagem comenta o ícone. */
  onHighlight?: (active: boolean) => void;
  /**
   * Posição na grade do desktop (só no computador). Sem ela, o ícone fica
   * no fluxo normal e não arrasta.
   */
  position?: Point | undefined;
  /** Durante o arraste: onde o ícone está agora (para mostrar o encaixe). */
  onDragMove?: (point: Point) => void;
  /** Ao soltar: o desktop encaixa numa célula livre e devolve a posição. */
  onDrop?: (point: Point) => Point;
  /** Até onde o ícone pode ser arrastado, em px a partir do canto da área. */
  dragBounds?: { left: number; top: number; right: number; bottom: number };
};

const SNAP = { duration: 0.14, ease: "easeOut" } as const;

/**
 * Ícone do desktop. Mouse: clique seleciona, duplo clique abre e arrastar
 * muda o ícone de lugar (ele se encaixa na grade, sem cair em cima de
 * outro). Toque: um toque abre. Teclado: Enter abre.
 */
export default function DesktopIcon({
  label,
  icon,
  hint,
  selected,
  onSelect,
  onOpen,
  onHighlight,
  position,
  onDragMove,
  onDrop,
  dragBounds,
}: DesktopIconProps) {
  const activation = useIconActivation({ onSelect, onOpen });
  const canDrag = Boolean(position && onDrop);
  // O ícone fica ancorado no canto da área; a célula da grade é só o
  // deslocamento (x, y). Assim o arraste e o encaixe usam as mesmas
  // coordenadas e nada "pula" quando o ícone muda de célula.
  const x = useMotionValue(position?.left ?? 0);
  const y = useMotionValue(position?.top ?? 0);
  const dragged = useRef(false);

  // Célula nova vinda de fora (carregou do navegador, a tela mudou de
  // tamanho...): vai direto para lá, sem atrapalhar o encaixe em andamento.
  useEffect(() => {
    if (dragged.current || x.isAnimating() || y.isAnimating()) return;
    x.set(position?.left ?? 0);
    y.set(position?.top ?? 0);
  }, [position?.left, position?.top, x, y]);

  const current = () => ({ left: x.get(), top: y.get() });

  /** O clique que encerra um arraste não deve selecionar nem abrir. */
  function swallowAfterDrag(event: React.SyntheticEvent) {
    if (dragged.current) {
      event.stopPropagation();
      event.preventDefault();
    }
  }

  return (
    <motion.div
      className={canDrag ? "absolute top-0 left-0" : "relative"}
      style={{ x, y }}
      drag={canDrag}
      dragMomentum={false}
      dragElastic={0}
      {...(dragBounds ? { dragConstraints: dragBounds } : {})}
      whileDrag={{ scale: 1.06, zIndex: 5 }}
      onDragStart={() => {
        dragged.current = true;
        onSelect();
      }}
      onDrag={() => onDragMove?.(current())}
      onDragEnd={() => {
        if (onDrop) {
          // Encaixa rápido na célula livre, como no Windows (sem quicar).
          const to = onDrop(current());
          animate(x, to.left, SNAP);
          animate(y, to.top, SNAP);
        }
        window.setTimeout(() => (dragged.current = false), 60);
      }}
      onClickCapture={swallowAfterDrag}
      onDoubleClickCapture={swallowAfterDrag}
    >
      <Tooltip label={hint} side="right">
        <button
          type="button"
          {...activation}
          aria-pressed={selected}
          aria-label={`${label} — abrir com duplo clique ou Enter`}
          onMouseEnter={() => onHighlight?.(true)}
          onMouseLeave={() => onHighlight?.(false)}
          onFocus={() => onHighlight?.(true)}
          onBlur={() => onHighlight?.(false)}
          className={`group flex w-24 flex-col items-center gap-1.5 rounded-2xl p-2 text-center transition-colors duration-150 focus-visible:outline-offset-0 ${
            selected ? "bg-royal/8" : "hover:bg-navy/4"
          }`}
        >
          <span className="grid h-14 w-14 place-items-center transition-transform duration-300 ease-[var(--ease-spring)] group-hover:-translate-y-1 group-active:scale-95">
            {icon}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[13px] leading-tight font-bold whitespace-nowrap transition-colors duration-150 ${
              selected ? "bg-royal text-paper" : "text-navy"
            }`}
          >
            {label}
          </span>
        </button>
      </Tooltip>
    </motion.div>
  );
}
