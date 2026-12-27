"use client";
import { useEffect, type ReactNode } from "react";
import { motion, MotionConfig } from "motion/react";

let hasMounted = false;

export default function Template({ children }: { children: ReactNode }) {
  const animate = hasMounted;
  useEffect(() => {
    hasMounted = true;
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={animate ? { opacity: 0, y: 8 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.32, 0.72, 0, 1] }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
