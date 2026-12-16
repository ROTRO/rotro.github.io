/**
 * Live platform figures shown in the home "By the numbers" band.
 *
 * These are claims about real systems, so they are never filled with invented
 * values. Set all three to measured numbers (as display strings) and the home
 * page switches from the career stats to these tiles; while any is null the
 * career stats (years, teams, projects, prize) are shown instead.
 *
 * Examples of the expected format: '2.4M', '99.95%', '120 ms'.
 */
export const PLATFORM_METRICS: {
  requestsPerDay: string | null;
  uptime: string | null;
  latency: string | null;
} = {
  requestsPerDay: null,
  uptime: null,
  latency: null,
};
