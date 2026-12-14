"use client";

import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { FREE_WINDOWS_QUERY, useMediaQuery } from "../../lib/useMediaQuery";
import type { PortfolioProject, ProjectImage } from "../../types/portfolio";
import { Tooltip } from "../os/ui";
import { usePageTransition } from "../transition/PageTransition";
import EndOfFile from "./stage/EndOfFile";
import Features from "./stage/Features";
import Hero from "./stage/Hero";
import Lightbox from "./stage/Lightbox";
import Product from "./stage/Product";
import Role from "./stage/Role";
import SectionHeading from "./stage/SectionHeading";
import Stack from "./stage/Stack";
import { HorizontalGallery, StageProvider } from "./stage/effects";

type SectionId =
  | "project"
  | "product"
  | "features"
  | "interface"
  | "role"
  | "stack";

function clickOrigin(event: MouseEvent) {
  return { x: event.clientX, y: event.clientY };
}

type ProjectStageProps = {
  project: PortfolioProject;
  position: number;
  total: number;
  prev?: PortfolioProject | undefined;
  next?: PortfolioProject | undefined;
};

/**
 * Página do projeto (/projetos/[slug]): uma janela em tela cheia cujo
 * conteúdo rola por dentro. Este arquivo cuida só da "casca" — barra do
 * topo, progresso de leitura, Esc e visualizador de imagens. Cada seção mora
 * em ./stage/ (Hero, Product, Features, Role, Stack, EndOfFile) e os efeitos
 * de animação em ./stage/effects.tsx. O conteúdo vem de data/portfolio.ts.
 */
export default function ProjectStage({
  project,
  position,
  total,
  prev,
  next,
}: ProjectStageProps) {
  const { navigate } = usePageTransition();
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = Boolean(useReducedMotion());
  // Arraste/hover só fora das telas de toque (no toque, o gesto é rolar).
  const finePointer = !useMediaQuery("(pointer: coarse)");
  const wide = useMediaQuery(FREE_WINDOWS_QUERY);
  const [lightbox, setLightbox] = useState<number | null>(null);

  const images = [project.cover, ...project.screenshots];
  const openImage = useCallback(
    (image: ProjectImage) => setLightbox(Math.max(images.indexOf(image), 0)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [project.id],
  );
  const figureNumber = useCallback(
    (image: ProjectImage) => images.indexOf(image) + 1,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [project.id],
  );

  // Progresso de leitura (barra no topo + % na barra de status).
  const { scrollYProgress } = useScroll({ container: containerRef });
  const progressBar = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
  });

  // Altura útil da janela, usada pelas seções de tela cheia.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const update = () =>
      container.style.setProperty("--stage-h", `${container.clientHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  function backToDesktop(event?: MouseEvent) {
    navigate("/?janela=projects", {
      ...(event ? { origin: clickOrigin(event) } : {}),
      label: "Desktop",
    });
  }

  function goToProject(target: PortfolioProject, event: MouseEvent) {
    navigate(`/projetos/${target.id}`, {
      origin: clickOrigin(event),
      label: target.title,
    });
  }

  // Esc fecha o visualizador ou volta ao desktop.
  const escape = useRef({ lightbox, backToDesktop });
  escape.current = { lightbox, backToDesktop };
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (escape.current.lightbox !== null) setLightbox(null);
      else escape.current.backToDesktop();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <StageProvider
        value={{
          containerRef,
          finePointer,
          reduceMotion,
          openImage,
          figureNumber,
        }}
      >
        <main className="wallpaper fixed inset-0 flex flex-col md:p-3 lg:p-4">
          <motion.section
            aria-labelledby="project-title"
            className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-paper ring-1 ring-navy/8 md:rounded-3xl md:shadow-lift"
            initial={{ opacity: 0, scale: 0.97, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <header className="relative flex shrink-0 items-center gap-2 border-b border-line px-3 py-2">
              <button
                type="button"
                onClick={backToDesktop}
                className="press flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-navy/70 hover:bg-navy/5 hover:text-navy"
              >
                ← <span className="hidden sm:inline">Voltar</span>
              </button>
              <p className="min-w-0 flex-1 truncate text-center font-display text-[15px] font-medium text-navy">
                {project.title}
              </p>
              <div className="flex items-center gap-1">
                {prev ? (
                  <Tooltip label={`Anterior: ${prev.title}`}>
                    <StepButton
                      label={`Projeto anterior: ${prev.title}`}
                      onClick={(event) => goToProject(prev, event)}
                    >
                      ‹
                    </StepButton>
                  </Tooltip>
                ) : null}
                <span className="px-1 font-display text-xs text-navy/45">
                  {position}/{total}
                </span>
                {next ? (
                  <Tooltip label={`Próximo: ${next.title}`}>
                    <StepButton
                      label={`Próximo projeto: ${next.title}`}
                      onClick={(event) => goToProject(next, event)}
                    >
                      ›
                    </StepButton>
                  </Tooltip>
                ) : null}
              </div>
              {/* Progresso de leitura. */}
              <motion.span
                aria-hidden
                style={{ scaleX: progressBar }}
                className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-gradient-to-r from-royal to-sun"
              />
            </header>

            <div className="relative flex min-h-0 flex-1">
              {/* O "documento" que rola dentro da janela. */}
              <div
                ref={containerRef}
                className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto"
              >
                <Section id="project">
                  <Hero project={project} />
                </Section>

                <Section id="product">
                  <Product project={project} />
                </Section>

                <Section id="features">
                  <Features project={project} />
                </Section>

                <Section id="interface">
                  <HorizontalGallery
                    images={project.screenshots}
                    enabled={wide && !reduceMotion}
                    header={
                      <SectionHeading
                        label="Interface"
                        aside="arraste as imagens"
                      />
                    }
                  />
                </Section>

                <Section id="role">
                  <Role project={project} />
                </Section>

                <Section id="stack">
                  <Stack project={project} />
                </Section>

                <EndOfFile
                  next={next}
                  onBack={backToDesktop}
                  onNext={goToProject}
                />
              </div>
            </div>
          </motion.section>

          {lightbox !== null && images[lightbox] ? (
            <Lightbox
              images={images}
              index={lightbox}
              onIndex={setLightbox}
              onClose={() => setLightbox(null)}
            />
          ) : null}
        </main>
      </StageProvider>
    </MotionConfig>
  );
}

function StepButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: (event: MouseEvent) => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="press grid h-8 w-8 place-items-center rounded-full text-lg leading-none text-navy/70 hover:bg-navy/5 hover:text-navy"
    >
      {children}
    </button>
  );
}

/** Seção com âncora (usada pelos links internos). */
function Section({
  id,
  className,
  children,
}: {
  id: SectionId;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={`stage-${id}`} className={`relative ${className ?? ""}`}>
      {children}
    </section>
  );
}
