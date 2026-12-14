"use client";

import { usePathname } from "next/navigation";
import { usePageTransition } from "../transition/PageTransition";
import Icon from "./Icon";
import OsWindow from "./OsWindow";
import { Button } from "./ui";

/** 404 como mensagem de erro do sistema. */
export default function NotFoundDialog() {
  const pathname = usePathname();
  const { navigate } = usePageTransition();

  function goBack() {
    if (window.history.length > 1) window.history.back();
    else navigate("/", { label: "Desktop" });
  }

  return (
    <main className="wallpaper fixed inset-0">
      <h1 className="sr-only">Erro 404: arquivo não encontrado</h1>
      <OsWindow
        title="Erro 404"
        icon="error"
        variant="dialog"
        width={440}
        draggable={false}
        autoFocus
        onClose={() => navigate("/", { label: "Desktop" })}
      >
        <div className="flex gap-4">
          <Icon name="error" size={44} />
          <div className="min-w-0 space-y-2">
            <p className="font-display text-xl font-medium text-royal">
              Erro 404
            </p>
            <p className="leading-snug">
              O arquivo que você procurava não foi encontrado.
            </p>
            <p className="truncate font-mono text-xs text-navy/70">
              C:\{pathname?.replaceAll("/", "\\").replace(/^\\/, "")}
            </p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="primary" onClick={goBack}>
            Voltar
          </Button>
          <Button onClick={() => navigate("/", { label: "Desktop" })}>
            Desktop
          </Button>
        </div>
      </OsWindow>
    </main>
  );
}
