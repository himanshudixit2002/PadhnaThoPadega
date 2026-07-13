/** Factory for unique VizStep ids within a single generateSteps run. */
export function createStepIdFactory() {
  let n = 0;
  return (prefix: string) => `${prefix}-${++n}`;
}

/**
 * React list key when the same logical id can appear more than once
 * (history trails, queues, scrubbing back to a prior step, etc.).
 */
export function listKey(id: string | number, index: number): string {
  return `${id}__${index}`;
}
