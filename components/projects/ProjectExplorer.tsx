"use client";

import { useRouter } from "next/navigation";
import { useState, type MouseEvent } from "react";
import { projects } from "../../data/portfolio";
import type { OpenOrigin } from "../../lib/useIconActivation";
import type { WindowState } from "../../lib/windowState";
import ManagedWindow from "../os/ManagedWindow";
import { ContextMenu } from "../os/Menus";
import { useWindowManager } from "../os/WindowManager";
import { usePageTransition } from "../transition/PageTransition";
import ProjectAppIcon from "./ProjectAppIcon";

/**
 * Pasta Projetos: só os "aplicativos", sem barra de menus nem de status.
 * Clique seleciona, duplo clique (ou toque) abre o projeto na página dele,
 * Ctrl/clique do meio abre em nova aba e o botão direito abre o menu de
 * contexto.
 */
export default function ProjectExplorer({ win }: { win: WindowState }) {
  const { open } = useWindowManager();
  const router = useRouter();
  const { navigate } = usePageTransition();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; id: string } | null>(
    null,
  );

  const hrefOf = (id: string) => `/projetos/${id}`;
  const openProject = (id: string, origin?: OpenOrigin) =>
    navigate(hrefOf(id), {
      ...(origin ? { origin } : {}),
      label: projects.find((project) => project.id === id)?.title ?? id,
    });
  const openInNewTab = (id: string) =>
    window.open(hrefOf(id), "_blank", "noopener");
  /** Ctrl/Cmd + clique ou clique do meio: nova aba, como num link. */
  const handleNewTabClick = (id: string) => (event: MouseEvent) => {
    if (event.button === 1 || event.ctrlKey || event.metaKey) {
      event.preventDefault();
      event.stopPropagation();
      openInNewTab(id);
    }
  };

  return (
    <ManagedWindow win={win} width={560} bodyClassName="">
      {/* Clique no vazio limpa a seleção, como num explorador de verdade. */}
      <div
        className="h-full p-5"
        onClick={(event) => {
          if (event.target === event.currentTarget) setSelectedId(null);
        }}
      >
        <ul
          aria-label="Projetos"
          className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-3"
        >
          {projects.map((project) => (
            <li key={project.id}>
              <ProjectAppIcon
                project={project}
                selected={project.id === selectedId}
                onSelect={() => setSelectedId(project.id)}
                onOpen={(origin) => openProject(project.id, origin)}
                onPrefetch={() => router.prefetch(hrefOf(project.id))}
                onNewTabClick={handleNewTabClick(project.id)}
                onContextMenu={(event) => {
                  event.preventDefault();
                  setSelectedId(project.id);
                  setMenu({
                    x: event.clientX,
                    y: event.clientY,
                    id: project.id,
                  });
                }}
              />
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-xs font-semibold text-navy/35">
          Duplo clique para abrir
        </p>
      </div>

      {menu ? (
        <ContextMenu
          x={menu.x}
          y={menu.y}
          label="Opções do projeto"
          onClose={() => setMenu(null)}
          items={[
            {
              label: "Abrir",
              onSelect: () => openProject(menu.id, { x: menu.x, y: menu.y }),
            },
            {
              label: "Abrir em nova aba",
              onSelect: () => openInNewTab(menu.id),
            },
            "separator",
            {
              label: "Propriedades",
              onSelect: () => open({ kind: "properties", projectId: menu.id }),
            },
          ]}
        />
      ) : null}
    </ManagedWindow>
  );
}
