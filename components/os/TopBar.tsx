"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { owner, portfolioSections } from "../../data/portfolio";
import { useClock } from "../../lib/useClock";
import { PopupMenu, type MenuItem } from "./Menus";
import { windowMeta } from "./windowMeta";
import { useWindowManager } from "./WindowManager";

/**
 * Barra fina no topo: menu Início, uma entrada por janela aberta (clique
 * alterna foco/minimizar) e data e hora.
 */
export default function TopBar() {
  const { windows, activeKey, open, toggleFromTopBar } = useWindowManager();
  const [startOpen, setStartOpen] = useState(false);
  const clock = useClock();

  const startItems: MenuItem[] = [
    ...portfolioSections.map((section) => ({
      label: section.title,
      onSelect: () => open({ kind: "section", id: section.id }),
    })),
    "separator",
    { label: "Leia-me.txt", onSelect: () => open({ kind: "readme" }) },
    { label: "Desligar…", onSelect: () => open({ kind: "shutdown" }) },
  ];

  const ordered = [...windows].sort((a, b) => a.seq - b.seq);

  return (
    <nav
      aria-label="Barra do sistema"
      className="fixed inset-x-0 top-0 z-[1000] flex h-[var(--bar-h)] items-center gap-2 border-b border-navy/6 bg-paper/70 px-2 backdrop-blur-xl md:px-3"
    >
      <div className="relative">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={startOpen}
          aria-label="Início"
          onClick={() => setStartOpen((value) => !value)}
          className={`press flex h-8 items-center gap-2 rounded-full pr-3 pl-1 font-display text-sm font-medium transition-colors ${
            startOpen ? "bg-navy text-paper" : "text-navy hover:bg-navy/5"
          }`}
        >
          <span
            aria-hidden
            className={`grid h-6 w-6 place-items-center rounded-full text-xs font-semibold transition-transform duration-300 ease-[var(--ease-spring)] ${
              startOpen
                ? "rotate-[-12deg] bg-sun text-navy"
                : "bg-royal text-paper"
            }`}
          >
            {owner.shortName[0]}
          </span>
          {owner.shortName}
        </button>

        <AnimatePresence>
          {startOpen ? (
            <motion.div
              className="absolute top-full left-0 mt-2 w-56 origin-top-left"
              initial={{ opacity: 0, scale: 0.92, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{
                opacity: 0,
                scale: 0.96,
                y: -4,
                transition: { duration: 0.12 },
              }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            >
              <PopupMenu
                label="Menu Início"
                items={startItems}
                onClose={() => setStartOpen(false)}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <ul className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
        <AnimatePresence initial={false}>
          {ordered.map((win) => {
            const meta = windowMeta(win.spec);
            const active = win.key === activeKey && !win.minimized;
            return (
              <motion.li
                key={win.key}
                className="shrink-0"
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ type: "spring", stiffness: 500, damping: 32 }}
              >
                <button
                  type="button"
                  onClick={() => toggleFromTopBar(win.key)}
                  aria-pressed={active}
                  aria-label={`${meta.title}${win.minimized ? " (minimizada)" : ""}`}
                  className={`flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-bold transition-colors duration-150 ${
                    active
                      ? "bg-sky text-royal"
                      : win.minimized
                        ? "text-navy/40 hover:bg-navy/5"
                        : "text-navy/70 hover:bg-navy/5"
                  }`}
                >
                  <span
                    aria-hidden
                    className={`h-1.5 w-1.5 rounded-full ${
                      active
                        ? "bg-royal"
                        : win.minimized
                          ? "bg-navy/25"
                          : "bg-sun-deep"
                    }`}
                  />
                  <span className="hidden sm:inline">{meta.title}</span>
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      {clock ? (
        <time
          dateTime={clock.iso}
          className="shrink-0 px-1 font-display text-sm text-navy"
        >
          <span className="mr-2 hidden text-navy/55 sm:inline">
            {clock.date}
          </span>
          <span className="font-medium">{clock.time}</span>
        </time>
      ) : null}
    </nav>
  );
}
