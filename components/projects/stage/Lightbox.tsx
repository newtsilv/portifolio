"use client";

import type { ProjectImage } from "../../../types/portfolio";
import OsWindow from "../../os/OsWindow";
import { Button, StatusBar } from "../../os/ui";
import ProjectImageFrame from "../ProjectImageFrame";
import { pad } from "./utils";

/** Screenshot ampliada numa janela de diálogo, com anterior/próxima. */
export default function Lightbox({
  images,
  index,
  onIndex,
  onClose,
}: {
  images: ProjectImage[];
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
}) {
  const image = images[index];
  const count = images.length;
  if (!image) return null;

  const go = (step: number) => onIndex((index + step + count) % count);
  const size =
    image.width && image.height ? `${image.width} x ${image.height}` : "— x —";

  return (
    <div
      className="fixed inset-0 z-[500] bg-navy/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") go(1);
          if (event.key === "ArrowLeft") go(-1);
        }}
      >
        <OsWindow
          title={`Visualizador — ${image.name}`}
          icon="image"
          variant="dialog"
          width={1100}
          draggable={false}
          autoFocus
          onClose={onClose}
          bodyClassName="p-0"
          menu={
            <div className="flex shrink-0 items-center gap-2 border-b border-line px-3 py-2">
              <Button
                aria-label="Imagem anterior"
                onClick={() => go(-1)}
                className="min-h-8 px-2.5"
              >
                ←
              </Button>
              <Button
                aria-label="Próxima imagem"
                onClick={() => go(1)}
                className="min-h-8 px-2.5"
              >
                →
              </Button>
              <span className="truncate text-sm font-semibold text-navy/70">
                {image.caption ?? image.alt}
              </span>
            </div>
          }
          statusBar={
            <StatusBar items={[size, `${pad(index + 1)} / ${pad(count)}`]} />
          }
        >
          <ProjectImageFrame
            image={image}
            fit="contain"
            className="h-[min(calc(100dvh-12rem),62vw)] w-full rounded-none"
          />
        </OsWindow>
      </div>
    </div>
  );
}
