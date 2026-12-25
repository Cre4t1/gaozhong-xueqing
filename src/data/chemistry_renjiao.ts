import { CHEMISTRY_RENJIAO_B_SEEDS } from './chemistry_renjiao_b';
import { CHEMISTRY_RENJIAO_XB_SEEDS } from './chemistry_renjiao_xb';
import type { KpSeed } from './seedTypes';

export const CHEMISTRY_RENJIAO_SEEDS: KpSeed[] = [
  ...CHEMISTRY_RENJIAO_B_SEEDS,
  ...CHEMISTRY_RENJIAO_XB_SEEDS,
];
