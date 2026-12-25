import type { KnowledgePoint, SolvingMethod } from '../types/models';

export type KpSeed = Omit<
  KnowledgePoint,
  'subject' | 'mistakeCount' | 'relapseCount' | 'methods'
> & {
  solvingMethods: SolvingMethod[];
};

export function hydrateSubjectSeeds(subject: string, seeds: KpSeed[]): KnowledgePoint[] {
  return seeds.map((s, idx) => ({
    ...s,
    subject,
    textbookOrder: idx + 1,
    methods: s.solvingMethods.map((m) => `${m.title}：${m.trigger}`),
    mistakeCount: 0,
    relapseCount: 0,
  }));
}
