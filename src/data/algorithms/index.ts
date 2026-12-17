import type { AlgorithmCategory, AlgorithmCase } from '../../types/algorithm';
import { f2lAlgorithms } from './f2l.ts';
import { ollAlgorithms } from './oll.ts';
import { pllAlgorithms } from './pll.ts';
import { cfopAlternativeAuf } from './cfopAlternatives.ts';

export { f2lAlgorithms, ollAlgorithms, pllAlgorithms };

export const algorithmCounts: Record<AlgorithmCategory, number> = {
  F2L: f2lAlgorithms.length,
  OLL: ollAlgorithms.length,
  PLL: pllAlgorithms.length,
};

export const sourceAlgorithms: AlgorithmCase[] = [
  ...f2lAlgorithms,
  ...ollAlgorithms,
  ...pllAlgorithms,
];

export const algorithms: AlgorithmCase[] = sourceAlgorithms.map(caseData => ({
  ...caseData,
  alternatives: caseData.alternatives?.flatMap((notation, index) => {
    const auf = cfopAlternativeAuf[caseData.id]?.[index];
    return auf === null ? [] : [auf ? auf + ' ' + notation : notation];
  }),
  verificationStatus: 'model-verified',
}));
