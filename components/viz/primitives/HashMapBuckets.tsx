"use client";

import { memo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { springs, shake, magneticPull, ripple, opGlow, popIn } from "@/lib/motion";

export type BucketEntry = {
  key: string;
  value?: string | number;
};

type HashMapBucketsProps = {
  /** Bucket rows; each row is a chain of entries (collision chains supported). */
  buckets: BucketEntry[][];
  /** Key currently being looked up — its bucket shows a probe beam. */
  probeKey?: string | null;
  /** Bucket index of the active probe (for the beam even on a miss). */
  probeBucket?: number | null;
  /** Key that was just found — magnetic pull + glow. */
  hitKey?: string | null;
  /** Key that was just written — PUT ripple. */
  putKey?: string | null;
  /** Bucket index that just collided — shakes. */
  collisionBucket?: number | null;
  showIndices?: boolean;
  ariaLabel?: string;
};

/** Hash map buckets: probe beam, collision shake, magnetic hit, PUT ripple. */
function HashMapBucketsImpl({
  buckets,
  probeKey,
  probeBucket,
  hitKey,
  putKey,
  collisionBucket,
  showIndices = true,
  ariaLabel,
}: HashMapBucketsProps) {
  const reduced = useReducedMotion();
  const pull = magneticPull(-12);

  return (
    <div className="viz-hash-buckets" aria-label={ariaLabel ?? "Hash map"}>
      {buckets.map((chain, b) => {
        const probing = probeBucket === b;
        const colliding = collisionBucket === b;
        return (
          <motion.div
            key={b}
            className={`viz-hash-bucket ${probing ? "probing" : ""}`}
            variants={shake}
            animate={colliding && !reduced ? "hit" : "idle"}
          >
            {showIndices && <span className="viz-hash-bucket-idx">{b}</span>}
            <div className="viz-hash-chain">
              <AnimatePresence mode="popLayout">
                {chain.length === 0 && (
                  <motion.span
                    key="empty"
                    className="viz-hash-empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    ·
                  </motion.span>
                )}
                {chain.map((entry) => {
                  const isHit = hitKey === entry.key;
                  const isPut = putKey === entry.key;
                  const isProbed = probeKey === entry.key;
                  return (
                    <motion.div
                      key={entry.key}
                      layout
                      className={`viz-hash-entry ${isHit ? "hit" : ""} ${isProbed ? "probed" : ""}`}
                      variants={popIn}
                      initial="initial"
                      animate={
                        isHit && !reduced
                          ? { ...pull.animate, scale: 1.1 }
                          : "animate"
                      }
                      exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.2 } }}
                      transition={springs.snappy}
                      style={
                        isHit
                          ? { boxShadow: opGlow("success") }
                          : isPut
                            ? { boxShadow: opGlow("write") }
                            : undefined
                      }
                    >
                      <span className="viz-hash-key">{entry.key}</span>
                      {entry.value !== undefined && (
                        <>
                          <span className="viz-hash-arrow">→</span>
                          <span className="viz-hash-val">{entry.value}</span>
                        </>
                      )}
                      {isPut && !reduced && (
                        <motion.span
                          className="viz-hash-ripple"
                          variants={ripple}
                          initial="initial"
                          animate="hit"
                          aria-hidden
                        />
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
            {probing && (
              <motion.div
                className="viz-hash-beam"
                initial={reduced ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                aria-hidden
              />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

export const HashMapBuckets = memo(HashMapBucketsImpl);
