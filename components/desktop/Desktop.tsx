"use client";

import { AnimatePresence } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import {
  defaultGuideMessage,
  findProject,
  findSection,
  owner,
  portfolioSections,
} from "../../data/portfolio";
import { useIconGrid } from "../../lib/useIconGrid";
import type { WindowSpec, WindowState } from "../../lib/windowState";
import AboutApp from "../apps/AboutApp";
import ContactApp from "../apps/ContactApp";
import SkillsApp from "../apps/SkillsApp";
import { ReadmeNote, ResumeApp, ShutdownDialog } from "../apps/SystemApps";
import CharacterGuide from "../character/CharacterGuide";
import Icon from "../os/Icon";
import TopBar from "../os/TopBar";
import { useWindowManager, WindowManagerProvider } from "../os/WindowManager";
import ProjectExplorer from "../projects/ProjectExplorer";
import ProjectProperties from "../projects/ProjectProperties";
import DesktopIcon from "./DesktopIcon";
import FolderIcon from "./FolderIcon";

/**
 * A área de trabalho inteira: ícones, janelas, personagem e barra do topo.
 * `initialWindows` permite abrir o desktop já com janelas (ex.: a rota
 * /projetos/[id] abre a pasta Projetos e o programa do projeto).
 */
export default function Desktop({
  initialWindows = [],
}: {
  initialWindows?: WindowSpec[];
}) {
  return (
    <WindowManagerProvider initialWindows={initialWindows}>
      <DesktopScreen />
    </WindowManagerProvider>
  );
}

const README_ID = "readme";

type DesktopItem = {
  id: string;
  label: string;
  /** Tooltip (caminho do "arquivo"). */
  hint: string;
  icon: ReactNode;
  open: () => void;
};

function DesktopScreen() {
  const { windows, activeKey, open, close, desktopRef } = useWindowManager();
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [lastOpened, setLastOpened] = useState<string | null>(null);

  function openSection(id: string) {
    const section = findSection(id);
    if (!section) return;
    setSelected(id);
    setLastOpened(id);
    open({ kind: "section", id: section.id });
  }

  // Link antigo /?janela=projects (e afins) abre a janela correspondente.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("janela");
    if (findSection(id)) openSection(id!);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Esc fecha a janela em foco (quando o foco do teclado está dentro dela).
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || !activeKey) return;
      if (
        (document.activeElement as HTMLElement | null)?.closest("[role=dialog]")
      ) {
        close(activeKey);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeKey, close]);

  /** Ícones da área de trabalho, na ordem padrão (coluna a coluna). */
  const icons: DesktopItem[] = [
    ...portfolioSections.map((section) => ({
      id: section.id,
      label: section.title,
      hint: section.path,
      icon:
        section.id === "projects" ? (
          <FolderIcon />
        ) : (
          <Icon name={section.icon} size={46} />
        ),
      open: () => openSection(section.id),
    })),
    {
      id: README_ID,
      label: "Leia-me.txt",
      hint: "C:\\Users\\newt\\Desktop\\leia-me.txt",
      icon: <Icon name="note" size={46} />,
      open: () => {
        setSelected(README_ID);
        open({ kind: "readme" });
      },
    },
  ];
  const grid = useIconGrid(
    icons.map((item) => item.id),
    desktopRef,
  );

  const guideSection = findSection(hovered ?? lastOpened);
  const guideMessage =
    hovered === README_ID
      ? "Se perder, abre o Leia-me. Eu deixei umas dicas lá."
      : (guideSection?.message ?? defaultGuideMessage);

  return (
    <div className="wallpaper fixed inset-0 overflow-hidden">
      <h1 className="sr-only">
        {owner.name} — {owner.role}. Portfólio em forma de computador pessoal.
      </h1>

      <div
        ref={desktopRef}
        className="absolute inset-x-0 top-[var(--bar-h)] bottom-0"
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) setSelected(null);
        }}
      >
        {/* Marca d'água do papel de parede. */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-4 left-5 select-none md:bottom-8 md:left-10"
        >
          <p className="font-display text-6xl leading-none font-semibold tracking-tight text-royal/12 md:text-9xl">
            {owner.shortName.toLowerCase()}
            <span className="text-sun/70">.</span>
          </p>
          <p className="mt-2 font-display text-sm text-navy/50 md:text-base">
            {owner.name} · {owner.role}
          </p>
        </div>

        <nav
          aria-label="Área de trabalho"
          className={`${grid.enabled ? "absolute inset-0 z-[1]" : "relative z-[1]"} ${
            // Sem dica de caminho enquanto arrasta um ícone.
            grid.target ? "[&_.tooltip]:hidden" : ""
          }`}
          onPointerDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          {/* Enquanto arrasta: os lugares da grade e onde o ícone vai cair. */}
          {grid.slots.map((slot) => (
            <span
              key={`${slot.left}:${slot.top}`}
              aria-hidden
              className="pointer-events-none absolute h-[104px] w-[96px] rounded-2xl border border-dashed border-royal/15"
              style={{ left: slot.left, top: slot.top }}
            />
          ))}
          {grid.target ? (
            <span
              aria-hidden
              className="pointer-events-none absolute h-[104px] w-[96px] rounded-2xl border-2 border-royal/40 bg-royal/8 transition-[left,top] duration-100 ease-out"
              style={{ left: grid.target.left, top: grid.target.top }}
            />
          ) : null}

          <ul
            className={
              grid.enabled
                ? "contents"
                : "grid grid-cols-3 justify-items-center gap-y-4 px-2 pt-6 sm:grid-cols-4"
            }
          >
            {icons.map((item) => (
              <li key={item.id} className={grid.enabled ? "contents" : ""}>
                <DesktopIcon
                  label={item.label}
                  hint={item.hint}
                  icon={item.icon}
                  selected={selected === item.id}
                  onSelect={() => setSelected(item.id)}
                  onOpen={item.open}
                  onHighlight={(active) => setHovered(active ? item.id : null)}
                  position={grid.positionOf(item.id)}
                  onDragMove={(point) => grid.onDragMove(item.id, point)}
                  onDrop={(point) => grid.onDrop(item.id, point)}
                  dragBounds={grid.bounds}
                />
              </li>
            ))}
          </ul>
        </nav>

        <CharacterGuide message={guideMessage} />

        <AnimatePresence>
          {windows.map((win) => (
            <WindowContent key={win.key} win={win} />
          ))}
        </AnimatePresence>
      </div>

      <TopBar />
    </div>
  );
}

/** Escolhe o "programa" certo para cada janela aberta. */
function WindowContent({ win }: { win: WindowState }) {
  const { spec } = win;

  switch (spec.kind) {
    case "section":
      switch (spec.id) {
        case "about":
          return <AboutApp win={win} />;
        case "projects":
          return <ProjectExplorer win={win} />;
        case "skills":
          return <SkillsApp win={win} />;
        case "contact":
          return <ContactApp win={win} />;
        case "resume":
          return <ResumeApp win={win} />;
      }
      return null;
    case "properties": {
      const project = findProject(spec.projectId);
      return project ? <ProjectProperties win={win} project={project} /> : null;
    }
    case "readme":
      return <ReadmeNote win={win} />;
    case "shutdown":
      return <ShutdownDialog win={win} />;
  }
}
