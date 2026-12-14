import type { ButtonHTMLAttributes, ReactNode } from "react";

/**
 * Peças pequenas da interface do "Newt OS": botões, barra de
 * status, tooltip, tabela de propriedades e caixa de grupo.
 */

type ButtonVariant = "default" | "primary";

const BUTTON_BASE =
  "press inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-5 py-1.5 font-display text-[15px] font-medium disabled:cursor-not-allowed disabled:bg-mist disabled:text-navy/35 disabled:shadow-none disabled:ring-line";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  default:
    "bg-paper text-navy ring-1 ring-line hover:bg-sun-soft hover:ring-sun",
  primary:
    "bg-royal text-paper shadow-[0_6px_16px_-6px_rgb(52_102_246_/_0.7)] hover:bg-[#2753d8]",
};

export function buttonClass(variant: ButtonVariant = "default", extra = "") {
  return `${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${extra}`;
}

export function Button({
  variant = "default",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      type={type}
      className={buttonClass(variant, className)}
      {...props}
    />
  );
}

/** Link com cara de botão. Sem `href`, vira um botão desabilitado ("em breve"). */
export function LinkButton({
  href,
  children,
  variant = "default",
}: {
  href?: string | undefined;
  children: ReactNode;
  variant?: ButtonVariant;
}) {
  if (!href) {
    return (
      <button
        type="button"
        disabled
        className={buttonClass(variant)}
        title="Em breve"
      >
        {children}
      </button>
    );
  }
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      className={buttonClass(variant, "group")}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      {children}
      <span
        aria-hidden
        className="transition-transform duration-150 group-hover:translate-x-0.5"
      >
        →
      </span>
    </a>
  );
}

/** Barra inferior da janela, dividida em "gomos" afundados. */
export function StatusBar({ items }: { items: ReactNode[] }) {
  return (
    <div
      role="status"
      className="flex shrink-0 items-center gap-3 border-t border-line bg-mist/60 px-4 py-1.5 font-mono text-[11px] text-navy/60"
    >
      {items.map((item, i) => (
        <span
          key={i}
          className={`min-w-0 truncate ${
            i === items.length - 1 && items.length > 1
              ? "ml-auto shrink-0"
              : "flex-1"
          }`}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

/** Tooltip só visual (para mouse). O texto acessível vai no aria-label do alvo. */
export function Tooltip({
  label,
  children,
  side = "bottom",
  className,
}: {
  label: string;
  children: ReactNode;
  side?: "bottom" | "top" | "right";
  className?: string;
}) {
  const position = {
    bottom: "top-full left-1/2 mt-1 -translate-x-1/2",
    top: "bottom-full left-1/2 mb-1 -translate-x-1/2",
    right: "left-full top-1/2 ml-2 -translate-y-1/2",
  }[side];

  return (
    <span className={`group/tip relative inline-flex ${className ?? ""}`}>
      {children}
      <span
        aria-hidden
        className={`tooltip pointer-events-none absolute z-50 rounded-lg bg-navy px-2 py-1 font-mono text-[11px] whitespace-nowrap text-paper shadow-soft ${position}`}
      >
        {label}
      </span>
    </span>
  );
}

/** Tabela "Propriedades": rótulo à esquerda, valor à direita. */
export function PropertiesTable({
  rows,
  className,
}: {
  rows: { label: string; value: ReactNode }[];
  className?: string;
}) {
  return (
    <dl
      className={`grid grid-cols-[minmax(6.5rem,auto)_1fr] text-sm ${className ?? ""}`}
    >
      {rows.map((row) => (
        <div key={row.label} className="contents">
          <dt className="border-b border-line py-2 pr-4 text-[13px] text-navy/55">
            {row.label}
          </dt>
          <dd className="m-0 border-b border-line py-2 font-semibold text-ink">
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Caixa de grupo (fieldset + legend), como nos painéis de configuração antigos. */
export function GroupBox({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <fieldset
      className={`min-w-0 rounded-2xl bg-mist px-4 pt-3.5 pb-4 ${className ?? ""}`}
    >
      <legend className="float-left mb-2 w-full font-display text-sm font-medium text-royal">
        {label}
      </legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

/** Rótulo pequeno de sistema (PROFILE, INFO...). */
export function SystemLabel({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-1.5 rounded-full bg-sun-soft px-2.5 py-0.5 font-display text-xs font-medium text-navy">
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-sun-deep" />
      {children}
    </p>
  );
}
