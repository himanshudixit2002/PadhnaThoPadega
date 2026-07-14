"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { WatchVar } from "@/lib/types";
import { springs } from "@/lib/motion";

export function VarWatches({ watches }: { watches: WatchVar[] }) {
  if (!watches.length) return null;

  return (
    <div className="var-watches" aria-label="Variable watches">
      <AnimatePresence mode="popLayout">
        {watches.map((watch, i) => (
          <motion.div
            key={`${watch.name}-${i}`}
            layout
            className={`watch-chip tone-${watch.tone ?? "neutral"}`}
            initial={{ opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.88 }}
            transition={springs.snappy}
          >
            <span className="watch-name">{watch.name}</span>
            <motion.span
              key={`${watch.name}-${i}-${watch.value}`}
              className="watch-value"
              initial={{ opacity: 0, y: 6, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={springs.bouncy}
            >
              {watch.value}
            </motion.span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
