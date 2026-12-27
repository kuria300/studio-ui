import { animate } from "motion";

const TARGET = "[data-cart-target]";
const DURATION = 0.45;
const MAX_START_SIZE = 140;

export async function flyToCart(source: Element | null) {
  const target = document.querySelector<HTMLElement>(TARGET);
  if (!source || !target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (from.width === 0 || to.width === 0) return;
  const size = Math.min(from.width, from.height, MAX_START_SIZE);
  const startX = from.left + from.width / 2 - size / 2;
  const startY = from.top + from.height / 2 - size / 2;
  const dx = to.left + to.width / 2 - size / 2 - startX;
  const dy = to.top + to.height / 2 - size / 2 - startY;
  const lift = Math.min(140, Math.abs(dx) * 0.15 + 60);

  const ghost = document.createElement("div");
  ghost.setAttribute("aria-hidden", "true");
  ghost.appendChild(source.cloneNode(true));
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${startX}px`,
    top: `${startY}px`,
    width: `${size}px`,
    height: `${size}px`,
    overflow: "hidden",
    borderRadius: "18px",
    background: "#f3f3f3",
    zIndex: "80",
    pointerEvents: "none",
    boxShadow: "0 12px 30px rgba(0,0,0,.18)",
  });
  const inner = ghost.firstElementChild as HTMLElement | null;
  if (inner) Object.assign(inner.style, { width: "100%", height: "100%", objectFit: "cover" });
  document.body.appendChild(ghost);

  try {
    await animate(
      ghost,
      {
        x: [0, dx * 0.5, dx],
        y: [0, dy * 0.5 - lift, dy],
        scale: [1, 0.55, 0.12],
        opacity: [1, 1, 0.5],
        borderRadius: ["18px", "30%", "50%"],
      },
      { duration: DURATION, times: [0, 0.45, 1], ease: "easeInOut" },
    ).finished;
  } catch (error) {
    console.warn("Fly-to-cart animation interrupted:", error);
  } finally {
    ghost.remove();
  }
}
