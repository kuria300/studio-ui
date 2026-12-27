"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const SHEET_EASE = [0.32, 0.72, 0, 1] as const;

interface SheetProps {
  open: boolean;
  onClose: () => void;
  side: "left" | "right" | "center";
  title: string;
  hideTitle?: boolean;
  className?: string;
  children: ReactNode;
  footer?: ReactNode;
}

const panelMotion = {
  left: { initial: { x: "-104%" }, animate: { x: 0 }, exit: { x: "-104%" } },
  right: { initial: { x: "104%" }, animate: { x: 0 }, exit: { x: "104%" } },
  center: {
    initial: { opacity: 0, y: 24, scale: 0.97 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 16, scale: 0.98 },
  },
};

export default function Sheet({
  open,
  onClose,
  side,
  title,
  hideTitle,
  className,
  children,
  footer,
}: SheetProps) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [open, onClose]);

  const m = panelMotion[side];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]">
          <motion.button
            type="button"
            aria-label="Close"
            tabIndex={-1}
            onClick={onClose}
            className="absolute inset-0 bg-black/25 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            initial={m.initial}
            animate={m.animate}
            exit={m.exit}
            transition={{ duration: side === "center" ? 0.32 : 0.48, ease: SHEET_EASE }}
            className={cn(
              "absolute flex flex-col bg-white outline-none",
              side === "right" &&
                "inset-y-2 right-2 w-[min(440px,calc(100vw-1rem))] rounded-[28px] shadow-[0_30px_80px_-20px_rgba(0,0,0,.35)]",
              side === "left" &&
                "inset-y-2 left-2 w-[min(360px,calc(100vw-1rem))] rounded-[28px] shadow-[0_30px_80px_-20px_rgba(0,0,0,.35)]",
              side === "center" &&
                "inset-x-2 bottom-2 max-h-[92dvh] rounded-[28px] shadow-[0_30px_80px_-20px_rgba(0,0,0,.35)] sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[min(640px,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2",
              className,
            )}
          >
            <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-5">
              <h2 className={cn("display text-xl", hideTitle && "sr-only")}>{title}</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="press ml-auto grid size-10 place-items-center rounded-full bg-soft hover:bg-soft2"
              >
                <X aria-hidden className="size-[18px]" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">
              {children}
            </div>
            {footer && <div className="border-t border-line px-5 py-4">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
