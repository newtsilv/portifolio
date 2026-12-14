import {
  AppWindow,
  Cpu,
  EnvelopeSimple,
  FileText,
  Folder,
  Image,
  Info,
  Monitor,
  Note,
  UserCircle,
  WarningCircle,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";
import type { IconName } from "../../types/portfolio";

/**
 * Ícones do "Newt OS": Phosphor Icons no peso duotone. O contorno fica azul
 * e a camada de preenchimento (que o Phosphor desenha com opacidade) vira
 * amarelo sólido.
 */
const ICONS: Record<IconName, PhosphorIcon> = {
  folder: Folder,
  user: UserCircle,
  chip: Cpu,
  mail: EnvelopeSimple,
  document: FileText,
  note: Note,
  image: Image,
  computer: Monitor,
  error: WarningCircle,
  info: Info,
  app: AppWindow,
};

export default function Icon({
  name,
  size = 32,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  const Glyph = ICONS[name];
  return (
    <Glyph
      aria-hidden
      size={size}
      weight="duotone"
      className={`shrink-0 text-royal [&_[opacity]]:fill-sun [&_[opacity]]:opacity-100 ${className ?? ""}`}
    />
  );
}
