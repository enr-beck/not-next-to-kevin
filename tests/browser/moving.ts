/* For tests about movement: test.use(MOVING). All others run without it, see playwright.config.ts. */
export const MOVING = { contextOptions: { reducedMotion: 'no-preference' } } as const;
