import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/variants";
import { isCurrent, NAV, OFFICE } from "@/lib/site";

type Props = { path: string };

/**
 * P1 · Home · Menu — Mobile. Full-screen canford-950 dialog: focus trap, Escape, scroll lock
 * (Radix). The trigger inherits the header's state colour through --hdr-strong.
 */
export default function MobileMenu({ path }: Props) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.dataset.menuOpen = String(open);
  }, [open]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        className="-mr-2.5 inline-flex size-11 items-center justify-center text-(--hdr-strong) lg:hidden"
        aria-label="Open menu"
      >
        <svg width="24" height="10" viewBox="0 0 24 10" aria-hidden="true">
          <path d="M0 1h24M0 9h24" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content
          data-surface="dark"
          className="fixed inset-0 z-60 flex h-dvh flex-col overflow-y-auto bg-canford-950 px-5 pt-[env(safe-area-inset-top)] pb-[max(env(safe-area-inset-bottom),24px)] text-text-on-photo"
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <div className="flex h-16 shrink-0 items-center justify-between">
            <a
              href="/"
              onClick={() => setOpen(false)}
              className="font-display text-title-xs leading-6 tracking-[0.24em] uppercase"
              aria-label="Canford Estate Agents, home"
            >
              Canford
            </a>
            <Dialog.Close
              className="-mr-2.5 inline-flex size-11 items-center justify-center"
              aria-label="Close menu"
            >
              <X size={24} strokeWidth={1.5} aria-hidden="true" />
            </Dialog.Close>
          </div>

          <nav aria-label="Main" className="mt-2">
            <ul className="border-hairline-on-dark border-b">
              {NAV.map((item) => {
                const current = isCurrent(path, item.href);
                return (
                  <li key={item.href} className="border-hairline-on-dark border-t">
                    <a
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={current ? "page" : undefined}
                      className="flex min-h-19 items-center justify-between py-4 font-display text-figure leading-10"
                    >
                      {item.label}
                      <ArrowRight
                        size={16}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className={current ? "text-text-on-photo" : "text-text-on-photo-tertiary"}
                      />
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-auto flex flex-col items-center gap-2 pt-12 text-center">
            <a
              href="/appraisal"
              onClick={() => setOpen(false)}
              className={buttonClass({ variant: "inverse", size: "md", full: true, className: "h-input" })}
            >
              Book an appraisal
            </a>
            <p className="eyebrow mt-4 text-text-on-photo-tertiary">Call the Gold Coast office</p>
            <button
              type="button"
              data-demo="call"
              data-demo-detail={OFFICE.phone}
              className="figure text-lg leading-6"
            >
              {OFFICE.phone}
            </button>
            <p className="mt-4 text-text-on-photo-tertiary text-xs">
              {OFFICE.street}, {OFFICE.locality}
            </p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
