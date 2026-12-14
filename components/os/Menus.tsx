"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";

export type MenuItem =
  | {
      label: string;
      onSelect: () => void;
      disabled?: boolean;
      /** Marca de "opção ativa" (ex.: modo de visualização). */
      checked?: boolean;
      hint?: string;
    }
  | "separator";

/**
 * Lista de opções de um menu (menu Início ou menu de contexto).
 * Setas navegam, Enter seleciona, Esc fecha.
 */
export function PopupMenu({
  items,
  onClose,
  label,
  className,
  style,
}: {
  items: MenuItem[];
  onClose: () => void;
  label: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    ref.current
      ?.querySelector<HTMLButtonElement>("button:not(:disabled)")
      ?.focus();

    function handlePointer(event: PointerEvent) {
      if (!ref.current?.contains(event.target as Node)) onCloseRef.current();
    }
    // No próximo tick, para o clique que abriu o menu não fechá-lo.
    const timeout = window.setTimeout(() =>
      document.addEventListener("pointerdown", handlePointer),
    );
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener("pointerdown", handlePointer);
    };
  }, []);

  function handleKeyDown(event: KeyboardEvent) {
    const buttons = Array.from(
      ref.current?.querySelectorAll<HTMLButtonElement>(
        "button:not(:disabled)",
      ) ?? [],
    );
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      buttons[(index + 1) % buttons.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      buttons[(index - 1 + buttons.length) % buttons.length]?.focus();
    } else if (event.key === "Tab") {
      onClose();
    }
  }

  return (
    <ul
      ref={ref}
      role="menu"
      aria-label={label}
      onKeyDown={handleKeyDown}
      style={style}
      className={`z-[1100] min-w-44 rounded-2xl bg-paper p-1.5 shadow-lift ring-1 ring-navy/8 ${className ?? ""}`}
    >
      {items.map((item, i) =>
        item === "separator" ? (
          <li
            key={i}
            role="separator"
            className="mx-2 my-1.5 border-t border-line"
          />
        ) : (
          <li key={item.label} role="none">
            <button
              type="button"
              role={item.checked === undefined ? "menuitem" : "menuitemradio"}
              aria-checked={item.checked}
              disabled={item.disabled}
              onClick={() => {
                onClose();
                item.onSelect();
              }}
              className="flex min-h-9 w-full items-center gap-2 rounded-xl px-3 text-left text-[15px] font-semibold text-navy transition-colors duration-100 hover:bg-sky hover:text-royal focus-visible:bg-sky focus-visible:text-royal focus-visible:outline-none disabled:text-navy/30 disabled:hover:bg-transparent"
            >
              {item.checked !== undefined ? (
                <span
                  aria-hidden
                  className={`h-2 w-2 rounded-full ${item.checked ? "bg-sun-deep" : "bg-line"}`}
                />
              ) : null}
              <span className="flex-1">{item.label}</span>
              {item.hint ? (
                <span className="font-mono text-[10px] opacity-60">
                  {item.hint}
                </span>
              ) : null}
            </button>
          </li>
        ),
      )}
    </ul>
  );
}

/**
 * Menu de contexto no ponto do clique. Vai por portal para o <body>: dentro
 * de uma janela (que tem transform), `position: fixed` sairia deslocado.
 */
export function ContextMenu({
  x,
  y,
  items,
  label,
  onClose,
}: {
  x: number;
  y: number;
  items: MenuItem[];
  label: string;
  onClose: () => void;
}) {
  const left =
    typeof window === "undefined" ? x : Math.min(x, window.innerWidth - 200);
  const top =
    typeof window === "undefined" ? y : Math.min(y, window.innerHeight - 160);

  return createPortal(
    <PopupMenu
      label={label}
      items={items}
      onClose={onClose}
      className="fixed"
      style={{ left, top }}
    />,
    document.body,
  );
}
