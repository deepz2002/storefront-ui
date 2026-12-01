"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { forwardRef } from "react";

export const ExplainButton = forwardRef<
  HTMLButtonElement,
  { onClick: () => void }
>(function ExplainButton({ onClick }, ref) {
  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-accent bg-accent-soft px-5 font-medium text-accent-ink hover:shadow-soft"
    >
      <Sparkles aria-hidden className="h-4 w-4" />
      How did this match?
    </motion.button>
  );
});
