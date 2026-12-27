"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { Search } from "lucide-react";

const TYPE_MS = 55;
const HOLD_MS = 1800;
const ERASE_MS = 28;

export default function TypingSearch({ phrases }: { phrases: string[] }) {
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(0);
  const [erasing, setErasing] = useState(false);
  const reduced = useReducedMotion();
  const phrase = phrases[index % Math.max(phrases.length, 1)] ?? "";

  useEffect(() => {
    if (!phrase || reduced) return;
    const done = length === phrase.length;
    const timer = window.setTimeout(
      () => {
        if (!erasing && done) setErasing(true);
        else if (erasing && length === 0) {
          setErasing(false);
          setIndex((i) => i + 1);
        } else setLength((l) => l + (erasing ? -1 : 1));
      },
      !erasing && done ? HOLD_MS : erasing ? ERASE_MS : TYPE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [phrase, length, erasing, reduced]);

  if (phrases.length === 0) return null;
  const shown = reduced ? phrase : phrase.slice(0, length);

  return (
    <Link
      href={`/search?q=${encodeURIComponent(phrase)}`}
      className="press group mx-auto flex h-16 w-full max-w-2xl items-center gap-3 rounded-full bg-soft px-6 text-[clamp(1rem,2.4vw,1.25rem)] hover:bg-soft2"
    >
      <Search aria-hidden className="size-5 shrink-0 text-muted" />
      <span className="sr-only">Search the shop, for example {phrase}</span>
      <span aria-hidden className="truncate text-muted">
        Search for <span className="text-ink">{shown}</span>
        <span className="ml-px inline-block h-[1.1em] w-[2px] translate-y-[0.18em] animate-caret bg-ink" />
      </span>
    </Link>
  );
}
