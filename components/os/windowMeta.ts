import { findProject, findSection } from "../../data/portfolio";
import type { WindowSpec } from "../../lib/windowState";
import type { IconName } from "../../types/portfolio";

/** Título e ícone de uma janela (barra de título e barra do topo). */
export function windowMeta(spec: WindowSpec): {
  title: string;
  icon: IconName;
} {
  switch (spec.kind) {
    case "section": {
      const section = findSection(spec.id);
      return {
        title: section?.windowTitle ?? spec.id,
        icon: section?.icon ?? "app",
      };
    }
    case "properties": {
      const project = findProject(spec.projectId);
      return { title: `Propriedades: ${project?.title ?? ""}`, icon: "info" };
    }
    case "readme":
      return { title: "Leia-me", icon: "note" };
    case "shutdown":
      return { title: "Desligar", icon: "computer" };
  }
}
