"use client";

import { motion, useReducedMotion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Icon from "../os/Icon";

type TransitionOrigin = { x: number; y: number };

type NavigateOptions = {
  /** Ponto (em px da viewport) de onde a "tinta" se espalha. */
  origin?: TransitionOrigin;
  /** Texto grande mostrado enquanto a tela está coberta. */
  label?: string;
};

type PageTransitionContextValue = {
  navigate: (href: string, options?: NavigateOptions) => void;
};

type Phase = "idle" | "covering" | "covered" | "revealing";

const PageTransitionContext = createContext<PageTransitionContextValue | null>(
  null,
);

const COVER_DURATION = 0.42;
const REVEAL_DURATION = 0.36;
/** Se a navegação travar, a cortina sai sozinha depois disso. */
const SAFETY_TIMEOUT_MS = 4000;

function pathOf(href: string) {
  return new URL(href, window.location.href).pathname;
}

const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

/**
 * Transição entre telas: um círculo azul cresce a partir do clique até
 * cobrir a tela, mostra "Abrindo…" com barra de progresso, a rota troca por
 * baixo e o círculo se recolhe. Fica no layout raiz, então sobrevive à
 * troca de rota.
 */
export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const [phase, setPhase] = useState<Phase>("idle");
  const [origin, setOrigin] = useState<TransitionOrigin>({ x: 0, y: 0 });
  const [label, setLabel] = useState("");
  const targetRef = useRef<{ href: string; path: string } | null>(null);

  const navigate = useCallback(
    (href: string, options: NavigateOptions = {}) => {
      if (phase !== "idle") return;

      if (reduceMotion) {
        router.push(href, { scroll: false });
        return;
      }

      router.prefetch(href);
      targetRef.current = { href, path: pathOf(href) };
      setOrigin(
        options.origin ?? {
          x: window.innerWidth / 2,
          y: window.innerHeight / 2,
        },
      );
      setLabel(options.label ?? "");
      setPhase("covering");
    },
    [phase, reduceMotion, router],
  );

  function handleCovered() {
    const target = targetRef.current;
    if (!target) return;

    setPhase("covered");
    if (target.path === pathname) {
      setPhase("revealing");
      return;
    }
    router.push(target.href, { scroll: false });
  }

  // A nova rota foi montada: hora de levantar a cortina.
  useEffect(() => {
    if (phase === "covered" && targetRef.current?.path === pathname) {
      setPhase("revealing");
    }
  }, [pathname, phase]);

  useEffect(() => {
    if (phase !== "covered") return;
    const timeout = window.setTimeout(
      () => setPhase("revealing"),
      SAFETY_TIMEOUT_MS,
    );
    return () => window.clearTimeout(timeout);
  }, [phase]);

  // Círculo que nasce no clique e cresce até cobrir a tela inteira.
  const vw = typeof window === "undefined" ? 0 : window.innerWidth;
  const vh = typeof window === "undefined" ? 0 : window.innerHeight;
  const radius = Math.hypot(
    Math.max(origin.x, vw - origin.x),
    Math.max(origin.y, vh - origin.y),
  );
  const at = `at ${origin.x}px ${origin.y}px`;
  const from = `circle(0px ${at})`;
  const full = `circle(${radius}px ${at})`;

  return (
    <PageTransitionContext.Provider value={{ navigate }}>
      {children}

      {phase !== "idle" ? (
        <motion.div
          key="page-transition"
          aria-hidden
          className="fixed inset-0 z-9000 grid place-items-center bg-royal text-paper"
          initial={{ clipPath: from }}
          animate={
            phase === "revealing"
              ? {
                  clipPath: from,
                  opacity: 0.6,
                  transition: { duration: REVEAL_DURATION, ease: EASE_IN_OUT },
                }
              : {
                  clipPath: full,
                  transition: { duration: COVER_DURATION, ease: EASE_IN_OUT },
                }
          }
          onAnimationComplete={() => {
            if (phase === "covering") handleCovered();
            else if (phase === "revealing") {
              targetRef.current = null;
              setPhase("idle");
            }
          }}
        >
          <motion.div
            className="flex w-[min(20rem,calc(100vw-3rem))] flex-col items-center text-center"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: phase === "revealing" ? 0 : 1, y: 0 }}
            transition={{
              duration: 0.25,
              delay: phase === "revealing" ? 0 : 0.15,
            }}
          >
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-paper shadow-lift">
              <Icon name="app" size={30} />
            </span>
            <p className="mt-4 font-display text-2xl font-medium">
              {label || "Newt OS"}
            </p>
            <p className="mt-1 text-sm text-paper/70">
              {phase === "revealing" ? "Pronto" : "Abrindo"}
              <span className="page-transition-dots" />
            </p>
            <div className="progress-bar mt-4 h-1.5 w-40 bg-paper/20" />
          </motion.div>
        </motion.div>
      ) : null}
    </PageTransitionContext.Provider>
  );
}

export function usePageTransition() {
  const context = useContext(PageTransitionContext);
  if (!context) {
    throw new Error(
      "usePageTransition precisa estar dentro de <PageTransitionProvider>.",
    );
  }
  return context;
}
