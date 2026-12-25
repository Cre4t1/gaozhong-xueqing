import type { Grade, KnowledgePoint, QuestionType } from '../types/models';
import { BIOLOGY_RENJIAO_SEEDS } from './biology_renjiao';
import { CHEMISTRY_RENJIAO_SEEDS } from './chemistry_renjiao';
import { CHINESE_TONGBIAN_SEEDS } from './chinese_tongbian';
import { ENGLISH_YILIN_SEEDS } from './english_yilin';
import { GEOGRAPHY_RENJIAO_SEEDS } from './geography_renjiao';
import { HISTORY_TONGBIAN_SEEDS } from './history_tongbian';
import { MATH_LOGIC_TRACKS, MATH_SUJIAO_BOOKS, MATH_SUJIAO_KPS } from './math_sujiao';
import { PHYSICS_RENJIAO_SEEDS } from './physics_renjiao';
import { POLITICS_TONGBIAN_SEEDS } from './politics_tongbian';
import { hydrateSubjectSeeds } from './seedTypes';

export const BUILTIN_GRAPH_VERSION = 3;

export interface DemoSample {
  preferKpId: string;
  stemLatex: string;
  qType: QuestionType;
  answerKey: string;
}

export interface SubjectCurriculumMeta {
  id: string;
  books: string[];
  logicTracks: string[];
  gradeSubtitles: Record<Grade, string>;
  formulaFormat: 'latex' | 'mixed';
  formulaSectionTitle: string;
  formulaQuickTitle: string;
  formulaUnit: string;
  demoSample: DemoSample;
}

const PHYSICS_KPS = hydrateSubjectSeeds('physics', PHYSICS_RENJIAO_SEEDS);
const CHEMISTRY_KPS = hydrateSubjectSeeds('chemistry', CHEMISTRY_RENJIAO_SEEDS);
const BIOLOGY_KPS = hydrateSubjectSeeds('biology', BIOLOGY_RENJIAO_SEEDS);
const CHINESE_KPS = hydrateSubjectSeeds('chinese', CHINESE_TONGBIAN_SEEDS);
const ENGLISH_KPS = hydrateSubjectSeeds('english', ENGLISH_YILIN_SEEDS);
const HISTORY_KPS = hydrateSubjectSeeds('history', HISTORY_TONGBIAN_SEEDS);
const GEOGRAPHY_KPS = hydrateSubjectSeeds('geography', GEOGRAPHY_RENJIAO_SEEDS);
const POLITICS_KPS = hydrateSubjectSeeds('politics', POLITICS_TONGBIAN_SEEDS);

export const ALL_BUILTIN_KPS: KnowledgePoint[] = [
  ...MATH_SUJIAO_KPS,
  ...PHYSICS_KPS,
  ...CHEMISTRY_KPS,
  ...BIOLOGY_KPS,
  ...CHINESE_KPS,
  ...ENGLISH_KPS,
  ...HISTORY_KPS,
  ...GEOGRAPHY_KPS,
  ...POLITICS_KPS,
];

export const ALL_BUILTIN_KP_MAP = new Map<string, KnowledgePoint>(
  ALL_BUILTIN_KPS.map((kp) => [kp.id, kp])
);

export const SUBJECT_REGISTRY: Record<string, SubjectCurriculumMeta> = {
  math: {
    id: 'math',
    books: MATH_SUJIAO_BOOKS,
    logicTracks: MATH_LOGIC_TRACKS,
    gradeSubtitles: {
      1: '苏教版 · 必修一/二视野',
      2: '苏教版 · 选必一/二 · 含高一前置',
      3: '苏教版 · 全4册总复习视野',
    },
    formulaFormat: 'latex',
    formulaSectionTitle: '核心公式 / 定理',
    formulaQuickTitle: '高频出错公式速览',
    formulaUnit: '条公式',
    demoSample: {
      preferKpId: 'kp_ineq_basic',
      stemLatex:
        '已知正实数 $a, b$ 满足 $a + 2b = 1$，则 $\\dfrac{1}{a} + \\dfrac{1}{b}$ 的最小值为 ______。',
      qType: 'fill',
      answerKey:
        '$3 + 2\\sqrt{2}$（“1的代换”展开 $(a+2b)(\\frac{1}{a}+\\frac{1}{b}) = 3 + \\frac{2b}{a} + \\frac{a}{b}$）',
    },
  },
  physics: {
    id: 'physics',
    books: [
      '必修第一册',
      '必修第二册',
      '必修第三册',
      '选择性必修第一册',
      '选择性必修第二册',
      '选择性必修第三册',
    ],
    logicTracks: [
      '直线运动与牛顿力学',
      '曲线运动与天体力学',
      '能量与动量主线',
      '电场与恒定电路',
      '磁场、电磁感应与交流电',
      '振动波动、光学、热学与近代物理',
    ],
    gradeSubtitles: {
      1: '人教版 · 必修1~3视野',
      2: '人教版 · 选必1~3 · 含高一前置',
      3: '人教版 · 全6册总复习视野',
    },
    formulaFormat: 'mixed',
    formulaSectionTitle: '核心规律 / 公式',
    formulaQuickTitle: '高频出错公式与规律速览',
    formulaUnit: '条规律',
    demoSample: {
      preferKpId: 'phy_newton_law',
      stemLatex:
        '质量为 $2\\,\\text{kg}$ 的物块静止在光滑水平面上，受到水平恒力 $F = 6\\,\\text{N}$ 作用 $4\\,\\text{s}$，其末速度大小为（ ）。\nA. $6\\,\\text{m/s}$  B. $12\\,\\text{m/s}$  C. $16\\,\\text{m/s}$  D. $24\\,\\text{m/s}$',
      qType: 'choice',
      answerKey: 'B（由 $a = F/m = 3\\,\\text{m/s}^2$，再由 $v = at = 12\\,\\text{m/s}$）',
    },
  },
  chemistry: {
    id: 'chemistry',
    books: [
      '必修第一册',
      '必修第二册',
      '选择性必修1 化学反应原理',
      '选择性必修2 物质结构与性质',
      '选择性必修3 有机化学基础',
    ],
    logicTracks: [
      '化学计量、离子与氧化还原',
      '元素化合物与工艺流程',
      '化学反应原理与电化学',
      '物质结构与元素周期律',
      '有机化学基础与合成',
      '化学实验与探究',
    ],
    gradeSubtitles: {
      1: '人教版 · 必修1~2视野',
      2: '人教版 · 选必1~3 · 含高一前置',
      3: '人教版 · 全5册总复习视野',
    },
    formulaFormat: 'mixed',
    formulaSectionTitle: '核心方程式 / 规律',
    formulaQuickTitle: '高频出错方程式速览',
    formulaUnit: '条规律',
    demoSample: {
      preferKpId: 'chem_eq_lechat',
      stemLatex:
        '在恒容密闭容器中发生反应 $\\mathrm{N_2(g) + 3H_2(g) \\rightleftharpoons 2NH_3(g)}$（$\\Delta H < 0$），下列操作能使平衡正向移动的是（ ）。\nA. 升高温度  B. 充入氦气  C. 增大压强  D. 使用催化剂',
      qType: 'choice',
      answerKey: 'C（正反应气体分子数减少，增大压强平衡正向移动；升温逆移，恒容充惰性气体与催化剂均不移动）',
    },
  },
  biology: {
    id: 'biology',
    books: [
      '必修1 分子与细胞',
      '必修2 遗传与进化',
      '选择性必修1 稳态与调节',
      '选择性必修2 生物与环境',
      '选择性必修3 生物技术与工程',
    ],
    logicTracks: [
      '细胞结构与代谢主线',
      '细胞增殖与遗传变异',
      '生命活动调节与稳态',
      '种群群落与生态系统',
      '现代生物技术与实验探究',
    ],
    gradeSubtitles: {
      1: '人教版 · 必修1~2视野',
      2: '人教版 · 选必1~3 · 含高一前置',
      3: '人教版 · 全5册总复习视野',
    },
    formulaFormat: 'mixed',
    formulaSectionTitle: '核心规律 / 结论',
    formulaQuickTitle: '高频出错核心规律速览',
    formulaUnit: '条结论',
    demoSample: {
      preferKpId: 'bio_segregation_law',
      stemLatex:
        '某二倍体植物高茎（$D$）对矮茎（$d$）为显性，杂合子 $Dd$ 自交两代（$F_2$）中显性纯合子所占比例为 ______。',
      qType: 'fill',
      answerKey: '$3/8$（杂合子连续自交 $n$ 代：$Dd=(1/2)^n$，显性纯合子 $DD=\\frac{1-(1/2)^n}{2}$）',
    },
  },
  chinese: {
    id: 'chinese',
    books: ['必修上册', '必修下册', '选择性必修上册', '选择性必修中册', '选择性必修下册'],
    logicTracks: [
      '信息类文本阅读',
      '文学类文本（小说/散文）阅读',
      '文言文阅读与实虚词句式',
      '古代诗歌鉴赏与名篇默写',
      '语言文字运用',
      '议论文写作与审题立意',
    ],
    gradeSubtitles: {
      1: '统编版 · 必修上/下册视野',
      2: '统编版 · 选必上/中/下 · 含前置',
      3: '统编版 · 全5册总复习视野',
    },
    formulaFormat: 'mixed',
    formulaSectionTitle: '核心规律 / 答题模板',
    formulaQuickTitle: '高频出错答题模板速览',
    formulaUnit: '条模板',
    demoSample: {
      preferKpId: 'chn_b1_poem_imagery',
      stemLatex:
        '请结合诗句“孤帆远影碧空尽，唯见长江天际流”，简要赏析“尽”字的表达效果。',
      qType: 'solve',
      answerKey: '“尽”意为消失、看不见，写友人孤帆渐行渐远直至消融在蓝天尽头，以景结情、留白含蓄，凸显诗人对友人的依依不舍与怅惘。',
    },
  },
  english: {
    id: 'english',
    books: [
      '必修第一册',
      '必修第二册',
      '必修第三册',
      '选择性必修第一册',
      '选择性必修第二册',
      '选择性必修第三册',
      '选择性必修第四册',
    ],
    logicTracks: [
      '词法、时态与语态主线',
      '非谓语动词与三大从句',
      '特殊句式与长难句剖析',
      '阅读理解与七选五主线',
      '完形填空与语法填空',
      '应用文与读后续写',
    ],
    gradeSubtitles: {
      1: '译林版 · 必修1~3视野',
      2: '译林版 · 选必1~4 · 含高一前置',
      3: '译林版 · 全7册总复习视野',
    },
    formulaFormat: 'mixed',
    formulaSectionTitle: '核心句型 / 语法规则',
    formulaQuickTitle: '高频出错语法结构速览',
    formulaUnit: '条规则',
    demoSample: {
      preferKpId: 'eng_b3_ed_adv_oc',
      stemLatex:
        '语法填空：________ (see) from the top of the mountain, the city looks much smaller and quieter.',
      qType: 'fill',
      answerKey: 'Seen（逻辑主语 the city 与 see 之间为被动关系，用过去分词作条件/时间状语）',
    },
  },
  history: {
    id: 'history',
    books: [
      '中外历史纲要（上）',
      '中外历史纲要（下）',
      '选择性必修1 国家制度与社会治理',
      '选择性必修2 经济与社会生活',
      '选择性必修3 文化交流与传播',
    ],
    logicTracks: [
      '中国古代政治、经济与文化',
      '中国近现代抗争、革命与建设',
      '世界古代与近代资本主义演进',
      '世界现代格局与全球化',
      '国家制度、基层治理与经社变迁',
      '历史材料题与开放论述题法',
    ],
    gradeSubtitles: {
      1: '统编版 · 纲要上/下册视野',
      2: '统编版 · 选必1~3 · 含高一前置',
      3: '统编版 · 全5册总复习视野',
    },
    formulaFormat: 'mixed',
    formulaSectionTitle: '核心框架 / 答题模板',
    formulaQuickTitle: '高频出错分析框架速览',
    formulaUnit: '条框架',
    demoSample: {
      preferKpId: 'his_cn_suitang_institutions',
      stemLatex:
        '唐代两税法规定“唯以资产为宗，不以丁身为本”。这一规定在赋税制度演变上的最突出变化是（ ）。\nA. 取消了所有赋税  B. 以人丁为主转向以财产为主  C. 改收白银  D. 只征收土地税',
      qType: 'choice',
      answerKey: 'B（两税法改变了自战国以来以人丁为主的赋税制度，减轻了政府对农民的人身控制）',
    },
  },
  geography: {
    id: 'geography',
    books: [
      '必修第一册',
      '必修第二册',
      '选择性必修1 自然地理基础',
      '选择性必修2 区域发展',
      '选择性必修3 资源、环境与国家安全',
    ],
    logicTracks: [
      '地球运动与大气水文主线',
      '地表形态与自然整体性差异性',
      '人口城镇与产业交通区位',
      '区域发展与区际协调',
      '资源环境与国家安全',
    ],
    gradeSubtitles: {
      1: '人教版 · 必修1~2视野',
      2: '人教版 · 选必1~3 · 含高一前置',
      3: '人教版 · 全5册总复习视野',
    },
    formulaFormat: 'mixed',
    formulaSectionTitle: '核心原理 / 判读法则',
    formulaQuickTitle: '高频出错地理原理速览',
    formulaUnit: '条法则',
    demoSample: {
      preferKpId: 'geo_xb1_rotation',
      stemLatex:
        '北京时间（$120^\\circ\\text{E}$）为 10 月 1 日 8:00 时，伦敦（中时区）的区时为 ______。',
      qType: 'fill',
      answerKey: '10 月 1 日 0:00（东八区与中时区相差 8 小时，向西减 8 小时）',
    },
  },
  politics: {
    id: 'politics',
    books: [
      '必修1 中国特色社会主义',
      '必修2 经济与社会',
      '必修3 政治与法治',
      '必修4 哲学与文化',
      '选择性必修1 当代国际政治与经济',
      '选择性必修2 法律与生活',
      '选择性必修3 逻辑与思维',
    ],
    logicTracks: [
      '中国特色社会主义与经济生活',
      '政治与法治主线',
      '哲学与文化主线',
      '当代国际政治与经济',
      '法律与生活实务',
      '逻辑与思维及主观题破题',
    ],
    gradeSubtitles: {
      1: '统编版 · 必修1~4视野',
      2: '统编版 · 选必1~3 · 含高一前置',
      3: '统编版 · 全7册总复习视野',
    },
    formulaFormat: 'mixed',
    formulaSectionTitle: '核心原理 / 答题术语',
    formulaQuickTitle: '高频出错原理术语速览',
    formulaUnit: '条术语',
    demoSample: {
      preferKpId: 'pol_xb2_tort',
      stemLatex:
        '小明饲养的宠物犬挣脱牵引绳咬伤路人，经查小明并未故意放狗。关于本案的侵权责任归责原则，下列说法正确的是（ ）。\nA. 仅在小明有过错时才赔偿  B. 适用无过错侵权责任  C. 路人需自担全部损失  D. 属于违约责任',
      qType: 'choice',
      answerKey: 'B（饲养动物损害责任一般适用无过错侵权责任，无论饲养人有无过错均应承担侵权责任）',
    },
  },
};

export function getSubjectMeta(subjectId: string): SubjectCurriculumMeta {
  const found = SUBJECT_REGISTRY[subjectId];
  if (found) return found;
  return {
    id: subjectId,
    books: [],
    logicTracks: [],
    gradeSubtitles: {
      1: '高一视野',
      2: '高二 · 含高一前置',
      3: '全学段总复习视野',
    },
    formulaFormat: 'mixed',
    formulaSectionTitle: '核心规律 / 公式',
    formulaQuickTitle: '高频出错规律速览',
    formulaUnit: '条要点',
    demoSample: {
      preferKpId: '',
      stemLatex: '（示例题干：请在右上角设置 API Key 以启用真实拍照识别）',
      qType: 'solve',
      answerKey: '（示例参考答案）',
    },
  };
}
