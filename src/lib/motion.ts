/** Whether the visitor asked their device for less motion. */
export const prefersStill = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches;
