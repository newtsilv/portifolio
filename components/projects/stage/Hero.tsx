"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import type { PortfolioProject } from "../../../types/portfolio";
import { ProjectIconGraphic } from "../ProjectAppIcon";
import { EASE, Parallax, ShotWindow, useStage } from "./effects";

/**
 * Topo do projeto: ícone, título que sobe letra por letra, palavras-chave,
 * descrição curta e as imagens flutuando com parallax.
 */
export default function Hero({ project }: { project: PortfolioProject }) {
  const { containerRef } = useStage();
  const headline = project.headline ?? [project.title];
  const { scrollY } = useScroll({ container: containerRef });
  const hintOpacity = useTransform(scrollY, [0, 120], [1, 0]);

  const floating = [
    {
      image: project.cover,
      className: "lg:top-[8%] lg:right-[4%] lg:w-[34%]",
      rotate: 3,
      speed: 0.35,
    },
    {
      image: project.screenshots[1],
      className: "lg:top-[46%] lg:right-[27%] lg:w-[23%]",
      rotate: -4,
      speed: 0.9,
    },
    {
      image: project.screenshots[2],
      className: "lg:top-[58%] lg:right-[3%] lg:w-[20%]",
      rotate: 2,
      speed: 0.6,
    },
  ].flatMap((item) => (item.image ? [{ ...item, image: item.image }] : []));

  return (
    <div className="relative flex min-h-[var(--stage-h)] flex-col px-5 pt-8 pb-12 md:px-12 md:pt-12">
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 16, delay: 0.1 }}
      >
        <ProjectIconGraphic icon={project.icon} size={44} />
      </motion.div>

      <motion.h1
        id="project-title"
        aria-label={project.title}
        className="relative mt-5 font-display text-[clamp(2.5rem,5vw,5.25rem)] leading-[0.95] font-semibold tracking-[-0.02em] text-navy lg:w-[55%]"
      >
        {headline.map((line, i) => (
          <span
            key={line}
            aria-hidden
            className="block overflow-hidden pb-[0.05em] whitespace-nowrap"
          >
            {line.split("").map((char, c) => (
              <motion.span
                key={c}
                className={`inline-block ${i % 2 === 1 ? "text-royal" : "text-navy"}`}
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{
                  duration: 0.55,
                  delay: 0.25 + i * 0.12 + c * 0.025,
                  ease: EASE,
                }}
              >
                {char}
              </motion.span>
            ))}
          </span>
        ))}
      </motion.h1>

      <motion.div
        className="relative mt-6 max-w-xl lg:w-[55%]"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.75, duration: 0.5, ease: EASE }}
      >
        {project.keywords?.length ? (
          <ul className="flex flex-wrap gap-1.5">
            {project.keywords.map((keyword) => (
              <li
                key={keyword}
                className="rounded-full bg-sun-soft px-3 py-1 text-xs font-bold text-navy"
              >
                {keyword}
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mt-4 text-base leading-snug text-ink/80 md:text-lg">
          {project.shortDescription}
        </p>
        <p className="mt-4 text-sm font-semibold text-navy/50">
          Ano · {project.year}
        </p>
      </motion.div>

      {/* Janelinhas flutuantes: espalhadas no desktop, em grade no celular. */}
      <div className="relative mt-10 grid grid-cols-2 gap-4 lg:static lg:mt-0 lg:block">
        {floating.map((item, i) => (
          <Parallax
            key={item.image.name}
            speed={item.speed}
            className={`${i === 0 ? "col-span-2" : ""} relative hover:z-30 lg:absolute ${item.className}`}
          >
            <ShotWindow
              image={item.image}
              rotate={item.rotate}
              delay={0.6 + i * 0.12}
            />
          </Parallax>
        ))}
      </div>

      <motion.p
        aria-hidden
        style={{ opacity: hintOpacity }}
        className="absolute bottom-4 left-5 hidden items-center gap-2 font-display text-sm text-navy/60 md:left-12 md:flex"
      >
        role para baixo
        <span className="scroll-hint-arrow text-base leading-none">↓</span>
      </motion.p>
    </div>
  );
}
