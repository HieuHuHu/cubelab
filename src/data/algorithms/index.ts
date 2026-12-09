import type { AlgorithmCategory, AlgorithmCase } from '../../types/algorithm';
import { f2lAlgorithms } from './f2l';
import { ollAlgorithms } from './oll';
import { pllAlgorithms } from './pll';

export { f2lAlgorithms, ollAlgorithms, pllAlgorithms };

export const algorithmCounts: Record<AlgorithmCategory, number> = {
  F2L: f2lAlgorithms.length,
  OLL: ollAlgorithms.length,
  PLL: pllAlgorithms.length,
};

export const algorithms: AlgorithmCase[] = [
  ...f2lAlgorithms,
  ...ollAlgorithms,
  ...pllAlgorithms,
];
