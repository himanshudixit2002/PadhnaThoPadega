import type { TargetAndTransition, Transition, Variants } from "framer-motion";

export const springs = {
  snappy: { type: "spring", stiffness: 420, damping: 28, mass: 0.8 } as const,
  bouncy: { type: "spring", stiffness: 320, damping: 16, mass: 0.9 } as const,
  heavy: { type: "spring", stiffness: 180, damping: 22, mass: 1.2 } as const,
  soft: { type: "spring", stiffness: 220, damping: 30, mass: 1 } as const,
} satisfies Record<string, Transition>;

export const shake: Variants = {
  idle: { x: 0 },
  hit: {
    x: [0, -8, 8, -6, 6, -3, 3, 0],
    transition: { duration: 0.45 },
  },
};

export const celebrate: Variants = {
  idle: { scale: 1 },
  hit: {
    scale: [1, 1.12, 0.96, 1.04, 1],
    transition: { duration: 0.55 },
  },
};

export const flyArc = {
  initial: { opacity: 0, y: 12, scale: 0.7 },
  animate: {
    opacity: [0, 1, 1, 0],
    y: [12, -28, -40, -20],
    x: [0, 40, 90, 120],
    scale: [0.7, 1.05, 1, 0.85],
    transition: { duration: 0.7, ease: "easeOut" as const },
  },
};

export const gravityDrop: Variants = {
  initial: { opacity: 0, y: -36, scale: 0.85 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: springs.bouncy,
  },
  exit: {
    opacity: 0,
    y: -16,
    scale: 0.7,
    rotate: -10,
    transition: { duration: 0.25 },
  },
};

/* —— Physics presets (spring only on 2 keyframes; 3+ waypoints use tweens) —— */

// Expanding ring on WRITE/VISIT/HIT — 2 keyframes, tween (no spring).
export const ripple: Variants = {
  initial: { scale: 0.4, opacity: 0.6 },
  hit: {
    scale: [0.4, 2.2],
    opacity: [0.6, 0],
    transition: { duration: 0.55, ease: "easeOut" },
  },
};

// One-shot ring for VISIT/WRITE — snappier and brighter than ripple.
export const shockwave: Variants = {
  initial: { scale: 0.3, opacity: 0.9 },
  hit: {
    scale: [0.3, 1.9],
    opacity: [0.9, 0],
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

// Hash-entry → probe attraction. 2 keyframes (0 → dx), spring OK.
export function magneticPull(dx: number) {
  return {
    initial: { x: 0 },
    animate: {
      x: [0, dx],
      transition: springs.bouncy,
    },
  };
}

// SVG connector draw-on. 2 keyframes (0 → target), spring OK.
export function drawOn(target = 1) {
  return {
    initial: { pathLength: 0, opacity: 0 },
    animate: {
      pathLength: target,
      opacity: 1,
      transition: springs.heavy,
    },
  };
}

// Hover 3D tilt. 2 keyframes, spring. Apply transformPerspective via style.
export const tilt3D = {
  initial: { rotateX: 0, rotateY: 0 },
  hit: { rotateX: 8, rotateY: -8, transition: springs.bouncy },
};

// Snappy number / formula-term pop. 2 keyframes, spring.
export const kineticPop: Variants = {
  initial: { scale: 0.6, opacity: 0 },
  animate: {
    scale: 1,
    opacity: 1,
    transition: springs.snappy,
  },
};

// Tone-synced glow boxShadow using existing CSS tokens.
export function opGlow(tone: string): string {
  switch (tone) {
    case "success":
      return "0 0 0 1px var(--success-line-strong), 0 0 18px var(--success-45)";
    case "danger":
      return "0 0 0 1px var(--danger-light-50), 0 0 18px var(--danger-40)";
    case "read":
      return "0 0 0 1px var(--read-soft), 0 0 18px var(--structure-soft)";
    case "write":
      return "0 0 0 1px var(--accent-line), 0 0 18px var(--accent-glow)";
    default:
      return "0 0 0 1px var(--line-strong), 0 0 14px var(--white-05)";
  }
}

export const OP_HINTS: Record<string, string> = {
  INIT: "Set up the empty structure before scanning.",
  ITERATE: "Move the pointer to the next element.",
  COMPUTE: "Derive the value you need from the current input.",
  LOOKUP: "Probe the structure for a matching key.",
  MISS: "Not found — keep going and store what you saw.",
  PUT: "Write the current value into the structure.",
  HIT: "Found the match — you can finish.",
  RETURN: "Emit the answer and stop.",
  READ: "Inspect the next character or cell.",
  PUSH: "Opening symbol goes onto the stack.",
  MATCH: "Closing symbol pairs with the top — pop it.",
  ENQUEUE: "Add children / nodes for later processing.",
  LEVEL: "Process exactly one BFS layer.",
  VISIT: "Handle the front of the queue now.",
  INPUT: "See the raw intervals on the timeline.",
  SORT: "Order by start so overlaps become neighbors.",
  SEED: "Start the merged list with the first interval.",
  COMPARE: "Check whether the next range overlaps the last.",
  MERGE: "Stretch the last interval to cover the overlap.",
  APPEND: "No overlap — append as a new interval.",
  ALLOC: "Reserve the DP table.",
  BASE: "Fill the base cases you cannot derive.",
  WRITE: "Store the newly computed DP value.",
};

export function opTone(op?: string): string {
  if (!op) return "neutral";
  const hit = ["HIT", "MATCH", "MERGE", "RETURN", "WRITE"];
  const danger = ["MISS"];
  const read = ["READ", "LOOKUP", "COMPARE", "ITERATE", "VISIT", "LEVEL"];
  const write = ["PUT", "PUSH", "ENQUEUE", "SEED", "APPEND", "BASE", "ALLOC"];
  if (hit.includes(op)) return "success";
  if (danger.includes(op)) return "danger";
  if (read.includes(op)) return "read";
  if (write.includes(op)) return "write";
  return "neutral";
}

/* ————————————————————————————————————————————————————————————————
   Physics preset library v2 — universal DSA motion vocabulary.
   RULE: springs animate AT MOST 2 keyframes; any 3+ waypoint array
   and every repeating loop uses a tween (duration/ease/times).
   ———————————————————————————————————————————————————————————————— */

/** Continuous circular motion around the rest point (tween, linear, loops forever). */
export function orbit(radius = 14, duration = 6): TargetAndTransition {
  const N = 12;
  const xs: number[] = [];
  const ys: number[] = [];
  for (let k = 0; k <= N; k++) {
    const a = (k / N) * Math.PI * 2;
    xs.push(Number((radius * Math.cos(a)).toFixed(2)));
    ys.push(Number((radius * Math.sin(a)).toFixed(2)));
  }
  return {
    x: xs,
    y: ys,
    transition: { duration, ease: "linear", repeat: Infinity },
  };
}

/** Swinging rotation between -angle and +angle (tween easeInOut, mirrored loop). */
export function pendulum(angle = 8, duration = 1.1): TargetAndTransition {
  return {
    rotate: [-angle, angle],
    transition: {
      duration,
      ease: "easeInOut",
      repeat: Infinity,
      repeatType: "reverse",
    },
  };
}

/** Entrance with springy overshoot from small scale (2-keyframe spring, low damping). */
export const elasticIn: Variants = {
  initial: { opacity: 0, scale: 0.45 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 340, damping: 13, mass: 0.9 },
  },
};

/** Settle from oversized to rest with a wobble (2-keyframe spring, low damping). */
export const elasticSettle: Variants = {
  initial: { scale: 1.18, opacity: 0.7 },
  animate: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 300, damping: 11, mass: 1 },
  },
};

/** Slide in from dx with heavy momentum feel (2-keyframe spring, high mass). */
export function inertiaSlide(dx = -28) {
  return {
    initial: { x: dx, opacity: 0 },
    animate: {
      x: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 210, damping: 26, mass: 1.6 } as Transition,
    },
  };
}

/** Staggered sine bob for the i-th item in a sequence (tween, mirrored loop). */
export function wave(i = 0, step = 0.14, amplitude = 4): TargetAndTransition {
  return {
    y: [0, -amplitude],
    transition: {
      duration: 1.6,
      ease: "easeInOut",
      repeat: Infinity,
      repeatType: "reverse",
      delay: i * step,
    },
  };
}

/** Enter spinning in from an offset with scale (2 keyframes per prop, spring). */
export const vortexIn: Variants = {
  initial: { opacity: 0, scale: 0.4, rotate: -110 },
  animate: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: { type: "spring", stiffness: 260, damping: 19, mass: 1 },
  },
};

/** Gentle double-thump scale pulse loop (tween keyframes with times). */
export const heartbeat: TargetAndTransition = {
  scale: [1, 1.07, 1, 1.04, 1],
  transition: {
    duration: 1.2,
    times: [0, 0.18, 0.36, 0.5, 1],
    ease: "easeInOut",
    repeat: Infinity,
    repeatDelay: 0.35,
  },
};

/** Tween keyframe config to fly a token along an arc of waypoints (easeOut). */
export function cometPath(
  points: { x: number; y: number }[],
  duration = 0.7,
): TargetAndTransition {
  return {
    x: points.map((p) => p.x),
    y: points.map((p) => p.y),
    opacity: points.map((_, k) => (k === points.length - 1 ? 0 : 1)),
    transition: { duration, ease: "easeOut" },
  };
}

/** Clone any preset target with an index-based delay added to its transition. */
export function staggered<T extends TargetAndTransition>(
  preset: T,
  i: number,
  step = 0.06,
): T {
  return {
    ...preset,
    transition: { ...(preset.transition ?? {}), delay: (preset.transition?.delay ?? 0) + i * step },
  };
}

/** Snappy scale entrance (2-keyframe spring). */
export const popIn: Variants = {
  initial: { opacity: 0, scale: 0.55 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: springs.snappy,
  },
};

/** Quick scale exit (short tween so AnimatePresence resolves fast). */
export const popOut: TargetAndTransition = {
  opacity: 0,
  scale: 0.6,
  transition: { duration: 0.18, ease: "easeIn" },
};

/** Gentle idle levitation loop (tween, mirrored repeat). */
export const floatIdle: TargetAndTransition = {
  y: [0, -3.5],
  transition: {
    duration: 2.4,
    ease: "easeInOut",
    repeat: Infinity,
    repeatType: "reverse",
  },
};

/** Map an intensity label to a ready-to-use spring transition. */
export function springFor(intensity: "gentle" | "normal" | "strong"): Transition {
  switch (intensity) {
    case "gentle":
      return { type: "spring", stiffness: 170, damping: 26, mass: 1.1 };
    case "strong":
      return { type: "spring", stiffness: 460, damping: 18, mass: 0.7 };
    default:
      return { type: "spring", stiffness: 300, damping: 22, mass: 1 };
  }
}
