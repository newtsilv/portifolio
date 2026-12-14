"use client";

import { useState } from "react";
import { contacts } from "../../data/portfolio";
import type { WindowState } from "../../lib/windowState";
import ManagedWindow from "../os/ManagedWindow";
import Icon from "../os/Icon";
import { Button, LinkButton, StatusBar, SystemLabel } from "../os/ui";

/** Cartão de contato com cara de catálogo de endereços. */
export default function ContactApp({ win }: { win: WindowState }) {
  const [status, setStatus] = useState("Pronto");

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contacts.email);
      setStatus("E-mail copiado para a área de transferência");
    } catch {
      setStatus("Não foi possível copiar — selecione o texto manualmente");
    }
  }

  const links = [
    { label: "GitHub", href: contacts.github },
    { label: "LinkedIn", href: contacts.linkedin },
  ];

  return (
    <ManagedWindow
      win={win}
      width={480}
      statusBar={<StatusBar items={[status]} />}
    >
      <div className="flex items-center gap-3">
        <Icon name="mail" size={40} />
        <div>
          <SystemLabel>Contato</SystemLabel>
          <p className="mt-1 leading-snug">
            Quer conversar sobre um projeto ou oportunidade? Me chama.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-2">
        <label
          htmlFor="contact-email"
          className="text-[13px] font-semibold text-navy/60"
        >
          E-mail
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            id="contact-email"
            readOnly
            value={contacts.email}
            onFocus={(event) => event.currentTarget.select()}
            className="min-h-10 min-w-0 flex-1 rounded-full bg-mist px-4 font-mono text-sm ring-1 ring-line outline-none focus:ring-2 focus:ring-royal"
          />
          <Button onClick={copyEmail}>Copiar</Button>
        </div>
      </div>

      <ul className="mt-5 space-y-2">
        {links.map((link) => (
          <li
            key={link.label}
            className="flex items-center justify-between rounded-2xl bg-mist px-4 py-2.5 transition-colors duration-150 hover:bg-sun-soft"
          >
            <span className="font-display font-medium text-navy">
              {link.label}
            </span>
            <a
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="group link-underline text-sm font-bold text-royal"
            >
              abrir{" "}
              <span
                aria-hidden
                className="inline-block transition-transform duration-150 group-hover:translate-x-0.5"
              >
                →
              </span>
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-5">
        <LinkButton href={`mailto:${contacts.email}`} variant="primary">
          Enviar e-mail
        </LinkButton>
      </div>
    </ManagedWindow>
  );
}
