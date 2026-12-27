"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import Sheet from "@/components/UI/Sheet";
import {
  closeCookieSettings,
  getConsent,
  openCookieSettings,
  saveConsent,
  useConsent,
  useCookieSettingsOpen,
  type OptionalCategory,
} from "@/lib/consent";
import { cn } from "@/lib/utils";

const OPTIONAL: { id: OptionalCategory; title: string; body: string }[] = [
  {
    id: "analytics",
    title: "Analytics",
    body: "Counts visits and popular pages so we can improve the shop. Not in use yet; nothing loads unless you switch this on.",
  },
  {
    id: "marketing",
    title: "Marketing",
    body: "Lets ad partners measure campaigns and show you relevant offers elsewhere. Not in use yet; nothing loads unless you switch this on.",
  },
];

const pill =
  "press inline-flex h-11 items-center justify-center rounded-full px-5 text-[14px] font-medium";

export default function CookieBanner() {
  const consent = useConsent();
  const settingsOpen = useCookieSettingsOpen();
  const showBanner = consent === null && !settingsOpen;

  return (
    <>
      <AnimatePresence>
        {showBanner && (
          <motion.section
            role="region"
            aria-label="Cookie choices"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
            className="fixed inset-x-2 bottom-[calc(84px+env(safe-area-inset-bottom))] z-[60] rounded-[28px] bg-white p-5 shadow-[0_30px_80px_-20px_rgba(0,0,0,.35)] ring-1 ring-black/[0.04] sm:inset-x-auto sm:left-6 sm:w-[min(460px,calc(100vw-3rem))] md:bottom-6"
          >
            <h2 className="text-[15px] font-semibold">Your privacy, your choice</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">
              We only use cookies the shop needs to work: keeping you signed in and remembering your
              bag. Optional cookies stay off unless you allow them. Read our{" "}
              <Link href="/cookies" className="font-medium text-ink underline underline-offset-4">
                cookie policy
              </Link>
              .
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => saveConsent({ analytics: false, marketing: false })}
                className={cn(pill, "bg-soft hover:bg-soft2")}
              >
                Reject optional
              </button>
              <button
                type="button"
                onClick={() => saveConsent({ analytics: true, marketing: true })}
                className={cn(pill, "bg-ink text-white")}
              >
                Accept all
              </button>
            </div>
            <button
              type="button"
              onClick={openCookieSettings}
              className="mt-3 w-full text-center text-[13px] font-medium text-muted underline underline-offset-4 hover:text-ink"
            >
              Customize
            </button>
          </motion.section>
        )}
      </AnimatePresence>

      <Sheet open={settingsOpen} onClose={closeCookieSettings} side="center" title="Cookie settings">
        {settingsOpen && <CookieSettings />}
      </Sheet>
    </>
  );
}

function CookieSettings() {
  const saved = getConsent();
  const [choice, setChoice] = useState({
    analytics: saved?.analytics ?? false,
    marketing: saved?.marketing ?? false,
  });

  return (
    <div className="space-y-3 pt-1">
      <p className="text-[14px] leading-relaxed text-muted">
        Choose which optional cookies we may use. You can change this at any time from the
        &ldquo;Cookie settings&rdquo; link at the bottom of every page.
      </p>

      <Row
        title="Strictly necessary"
        body="Sign-in session, security and your bag. The shop cannot work without these, so they are always on."
        control={<span className="text-[13px] font-medium text-muted">Always on</span>}
      />
      {OPTIONAL.map((category) => (
        <Row
          key={category.id}
          title={category.title}
          body={category.body}
          control={
            <Toggle
              label={category.title}
              checked={choice[category.id]}
              onChange={(checked) => setChoice((c) => ({ ...c, [category.id]: checked }))}
            />
          }
        />
      ))}

      <div className="grid grid-cols-2 gap-2 pt-2">
        <button
          type="button"
          onClick={() => saveConsent({ analytics: false, marketing: false })}
          className={cn(pill, "bg-soft hover:bg-soft2")}
        >
          Reject optional
        </button>
        <button type="button" onClick={() => saveConsent(choice)} className={cn(pill, "bg-ink text-white")}>
          Save choices
        </button>
      </div>
    </div>
  );
}

function Row({ title, body, control }: { title: string; body: string; control: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-[20px] bg-soft p-4">
      <div>
        <h3 className="text-[14px] font-semibold">{title}</h3>
        <p className="mt-1 text-[13px] leading-relaxed text-muted">{body}</p>
      </div>
      <div className="shrink-0 pt-0.5">{control}</div>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-7 w-12 rounded-full transition-colors",
        checked ? "bg-ink" : "bg-soft2 ring-1 ring-inset ring-black/10",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute left-1 top-1 size-5 rounded-full bg-white shadow transition-transform",
          checked && "translate-x-5",
        )}
      />
    </button>
  );
}
