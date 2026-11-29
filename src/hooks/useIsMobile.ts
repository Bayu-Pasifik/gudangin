import { useMediaQuery } from './useMediaQuery';

/** Small or touch-first devices get the lighter rendering settings. */
export const useIsMobile = () => useMediaQuery('(max-width: 767px), (pointer: coarse)');
