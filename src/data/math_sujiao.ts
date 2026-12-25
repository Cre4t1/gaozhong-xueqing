import type { KnowledgePoint } from '../types/models';
import { MATH_SUJIAO_B1_SEEDS } from './math_sujiao_b1';
import { MATH_SUJIAO_B2_SEEDS } from './math_sujiao_b2';
import { MATH_SUJIAO_XB1_SEEDS } from './math_sujiao_xb1';
import { MATH_SUJIAO_XB2_SEEDS } from './math_sujiao_xb2';

export const MATH_GRAPH_VERSION = 2;

const ALL_SEEDS = [
  ...MATH_SUJIAO_B1_SEEDS,
  ...MATH_SUJIAO_B2_SEEDS,
  ...MATH_SUJIAO_XB1_SEEDS,
  ...MATH_SUJIAO_XB2_SEEDS,
];

export const MATH_SUJIAO_KPS: KnowledgePoint[] = ALL_SEEDS.map((s, idx) => ({
  ...s,
  subject: 'math',
  textbookOrder: idx + 1,
  methods: s.solvingMethods.map((m) => `${m.title}：${m.trigger}`),
  mistakeCount: 0,
  relapseCount: 0,
}));

export const MATH_SUJIAO_BOOKS = [
  '必修第一册',
  '必修第二册',
  '选择性必修第一册',
  '选择性必修第二册',
];

export const MATH_LOGIC_TRACKS = [
  '集合逻辑与不等式',
  '函数与导数主线',
  '三角与解三角形',
  '平面空间向量与立体几何',
  '解析几何主线',
  '数列与复数主线',
  '计数原理与概率统计',
];
