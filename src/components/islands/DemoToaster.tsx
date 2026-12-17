import { useEffect } from "react";
import { Toaster, toast } from "sonner";
import { DEMO_EVENT, type DemoToastDetail } from "@/lib/demo";

const DURATION = 5000;

function isDetail(value: unknown): value is DemoToastDetail {
  return (
    typeof value === "object" &&
    value !== null &&
    "title" in value &&
    "description" in value &&
    typeof value.title === "string" &&
    typeof value.description === "string"
  );
}

function DemoToast({ title, description }: DemoToastDetail) {
  return (
    <div
      data-surface="dark"
      className="glass flex w-[min(360px,calc(100vw-40px))] flex-col gap-1 rounded-md px-5 py-4 text-text-on-photo"
    >
      <span className="eyebrow text-accent-inverse">Demo</span>
      <p className="font-medium text-sm">{title}</p>
      <p className="text-text-on-photo-secondary text-xs">{description}</p>
    </div>
  );
}

/** One toaster for the site. Listens for `demo:toast` so any island or plain button can raise one. */
export default function DemoToaster() {
  useEffect(() => {
    const onToast = (event: Event) => {
      if (!(event instanceof CustomEvent) || !isDetail(event.detail)) return;
      const detail = event.detail;
      toast.custom(() => <DemoToast {...detail} />, { duration: DURATION });
    };
    window.addEventListener(DEMO_EVENT, onToast);
    return () => window.removeEventListener(DEMO_EVENT, onToast);
  }, []);

  return (
    <Toaster
      position="bottom-right"
      offset={{ bottom: 24, right: 24 }}
      mobileOffset={{ bottom: 96 }}
      gap={8}
      visibleToasts={3}
      toastOptions={{ unstyled: true }}
      containerAriaLabel="Demo notices"
    />
  );
}
