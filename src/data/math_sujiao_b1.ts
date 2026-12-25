import type { KnowledgePoint, SolvingMethod } from '../types/models';

export type KpSeed = Omit<KnowledgePoint, 'subject' | 'mistakeCount' | 'relapseCount' | 'methods'> & {
  solvingMethods: SolvingMethod[];
};

export const MATH_SUJIAO_B1_SEEDS: KpSeed[] = [
  // 第1章 集合
  {
    id: 'kp_set_concept',
    name: '集合的概念与表示',
    grade: 1,
    book: '必修第一册',
    chapter: '第1章 集合',
    logicTrack: '集合逻辑与不等式',
    logicOrder: 1,
    prereqIds: [],
    concepts: '集合三要素（确定性、互异性、无序性），元素与集合的属于关系，以及列举法、描述法、区间法与 Venn 图表示。',
    formulas: ['a \\in A,\\; a \\notin A', '\\mathbb{N},\\; \\mathbb{N}^*,\\; \\mathbb{Z},\\; \\mathbb{Q},\\; \\mathbb{R}'],
    solvingMethods: [
      {
        title: '代表元素识别法',
        trigger: '看到描述法 $\\{ \\cdots \\mid \\cdots \\}$ 求集合或求交集',
        steps: [
          '先看竖线前面的代表元素是数（$x$ 或 $y$）还是点（$(x,y)$）',
          '若为 $x$ 则解不等式/方程求定义域；若为 $y$ 则求函数值域',
          '若为 $(x,y)$ 则表示曲线上的点集，求交集等价于联立方程组求交点个数',
        ],
      },
      {
        title: '互异性反代检验法',
        trigger: '已知某元素属于含参数集合，求参数值',
        steps: [
          '让已知元素依次等于集合中各含参表达式，列出候选参数值',
          '把每个候选值逐一代回原集合写出全部元素',
          '剔除出现重复元素的参数值，保留满足互异性的解',
        ],
      },
    ],
    pitfalls: '忘记检验集合元素的互异性，或混淆数集 $\\{y|y=x^2\\}$ 与点集 $\\{(x,y)|y=x^2\\}$。',
  },
  {
    id: 'kp_set_subset',
    name: '子集、真子集与补集',
    grade: 1,
    book: '必修第一册',
    chapter: '第1章 集合',
    logicTrack: '集合逻辑与不等式',
    logicOrder: 2,
    prereqIds: ['kp_set_concept'],
    concepts: '子集、真子集、集合相等、全集与补集的概念；空集 $\\varnothing$ 是任何集合的子集。',
    formulas: ['n\\text{元子集数}=2^n,\\; \\text{真子集}=2^n-1,\\; \\text{非空真子集}=2^n-2', 'A\\subseteq B \\iff A\\cap B=A \\iff A\\cup B=B'],
    solvingMethods: [
      {
        title: '公式速算子集个数法',
        trigger: '求有限集合的子集、真子集或满足 $A\\subseteq X\\subseteq B$ 的集合 $X$ 个数',
        steps: [
          '确定必须放入 $X$ 的元素（来自 $A$）与可自由选择的元素（来自 $B\\setminus A$）',
          '设可自由选择的元素有 $m$ 个，则 $X$ 的总个数为 $2^m$',
          '若题目要求真包含（$\subsetneq$），再减去对应的 $1$ 或 $2$',
        ],
      },
      {
        title: '等价转化法',
        trigger: '题干出现 $A\\cap B=A$、$A\\cup B=B$ 或 $\\complement_U A \\supseteq \\complement_U B$',
        steps: [
          '利用包含等价链把运算关系统一翻译成 $A\\subseteq B$',
          '补集反演记住“补集越小，原集越大”',
        ],
      },
    ],
    pitfalls: '混淆“子集（含自身与空集）”和“非空真子集（需减 2）”；漏看 $\\in$ 与 $\\subseteq$ 的使用对象。',
  },
  {
    id: 'kp_set_ops',
    name: '集合的交并补运算',
    grade: 1,
    book: '必修第一册',
    chapter: '第1章 集合',
    logicTrack: '集合逻辑与不等式',
    logicOrder: 3,
    prereqIds: ['kp_set_subset'],
    concepts: '交集、并集与补集的混合运算以及德摩根律。',
    formulas: ['\\complement_U(A\\cap B)=(\\complement_U A)\\cup(\\complement_U B)', '\\complement_U(A\\cup B)=(\\complement_U A)\\cap(\\complement_U B)'],
    solvingMethods: [
      {
        title: '数轴 / Venn 图直观法',
        trigger: '离散整数集或连续实数区间做交、并、补混合运算',
        steps: [
          '先把各集合化简到最简形式（解出对应方程或不等式）',
          '离散集画 Venn 图填元素；连续区间画数轴并标明实心/空心端点',
          '按“先括号内、先补集、后交并”逐层读取结果',
        ],
      },
      {
        title: '德摩根律拆解补集法',
        trigger: '看到 $\\complement_U(A\\cap B)$ 或 $\\complement_U(A\\cup B)$ 嵌套复杂表达式',
        steps: [
          '应用“补入括号，交并互换”把外层补集下放到单个集合',
          '借助已知的 $\\complement_U A$、$\\complement_U B$ 直接拼出结果',
        ],
      },
    ],
    pitfalls: '把“并集”当成“交集”，或取补集时忘记把原闭端点改成开端点（及反之）。',
  },
  {
    id: 'kp_set_param',
    name: '含参集合关系与空集讨论',
    grade: 1,
    book: '必修第一册',
    chapter: '第1章 集合',
    logicTrack: '集合逻辑与不等式',
    logicOrder: 4,
    prereqIds: ['kp_set_ops'],
    concepts: '含参数的子集包含、交集为空集等临界边界判断，高频易漏空集与端点等号。',
    formulas: ['A=[a,b],\\; A=\\varnothing \\iff a>b', 'A=(a,b),\\; A=\\varnothing \\iff a\\ge b'],
    solvingMethods: [
      {
        title: '“先空后非空”两步法',
        trigger: '已知 $A\\subseteq B$ 或 $A\\cap B=\\varnothing$，且集合 $A$ 含参数',
        steps: [
          '第一步先令 $A=\\varnothing$（左端点大于/大于等于右端点，或方程无解），求出第一批参数范围',
          '第二步再假设 $A\\neq\\varnothing$，在数轴上画出 $A$ 落入目标区域的端点不等式',
          '最后把两步结果取并集',
        ],
      },
      {
        title: '端点等号独立代入法',
        trigger: '数轴上不确定边界处该写 $<$ 还是 $\\le$',
        steps: [
          '先列出不含等号的开区间关系',
          '单独令两端点相等，代回原集合写成具体区间',
          '逐一核验此时是否仍满足包含/空集条件，满足则补上等号',
        ],
      },
    ],
    pitfalls: '90% 的失分都在漏讨论 $A=\\varnothing$ 或把开闭端点等号写反。',
  },

  // 第2章 常用逻辑用语
  {
    id: 'kp_logic_cond',
    name: '充分、必要与充要条件',
    grade: 1,
    book: '必修第一册',
    chapter: '第2章 常用逻辑用语',
    logicTrack: '集合逻辑与不等式',
    logicOrder: 5,
    prereqIds: ['kp_set_param'],
    concepts: '命题、定理、定义，以及充分条件、必要条件、充要条件与集合包含关系的等价转化。',
    formulas: ['p\\Rightarrow q \\iff P\\subseteq Q\\;(\\text{小范围}\\Rightarrow\\text{大范围})', 'p\\Leftrightarrow q \\iff P=Q'],
    solvingMethods: [
      {
        title: '集合包含转化法（小推大）',
        trigger: '已知 $p, q$ 都是关于 $x$ 的范围或含参不等式，判断充要关系或求参数',
        steps: [
          '把 $p$、$q$ 分别化简为解集 $P$、$Q$',
          '口诀：“小范围推大范围”，若 $P\\subsetneq Q$ 则 $p$ 是 $q$ 的充分不必要条件',
          '若问“$p$ 的充分不必要条件是什么”，找一个比 $P$ 更小的真子集',
        ],
      },
      {
        title: '双向推演 + 反例法',
        trigger: '条件涉及函数性质、向量、几何或代数命题而非简单区间',
        steps: [
          '先验充分性（$p\\Rightarrow q$）：看能否直接推导，推不动立刻举反例否定',
          '再验必要性（$q\\Rightarrow p$）：同样尝试推导或举特殊值反例（如 $0, 1, -1$）',
        ],
      },
    ],
    pitfalls: '审题混淆“$p$ 是 $q$ 的什么条件”与“$p$ 的什么条件是 $q$”；忘记检查反向推导。',
  },
  {
    id: 'kp_logic_quant',
    name: '全称与存在量词命题及否定',
    grade: 1,
    book: '必修第一册',
    chapter: '第2章 常用逻辑用语',
    logicTrack: '集合逻辑与不等式',
    logicOrder: 6,
    prereqIds: ['kp_logic_cond'],
    concepts: '全称量词（$\\forall$）命题、存在量词（$\\exists$）命题的真假判断及否定规则。',
    formulas: ['\\neg(\\forall x\\in M,\\, p(x))\\iff \\exists x\\in M,\\, \\neg p(x)', '\\neg(\\exists x\\in M,\\, p(x))\\iff \\forall x\\in M,\\, \\neg p(x)'],
    solvingMethods: [
      {
        title: '“改量词、否结论、范围不动”口诀法',
        trigger: '题目要求写出某全称或存在命题的否定',
        steps: [
          '保持变量取值范围 $x\\in M$ 原样不动',
          '把 $\\forall$ 改为 $\\exists$，或把 $\\exists$ 改为 $\\forall$',
          '精准否定结论（如“$>$”否成“$\\le$”，“都是”否成“不都是”，“且”否成“或”）',
        ],
      },
      {
        title: '正难则反补集求参法',
        trigger: '已知命题“$\\neg p$ 为真”或“存在/任意命题为假”，求参数范围',
        steps: [
          '命题为假等价于其否定命题为真',
          '把全称翻译成最值恒成立（$\\ge$ 对最小值， $\\le$ 对最大值），把存在翻译成能成立（$\\ge$ 对最大值， $\\le$ 对最小值）',
        ],
      },
    ],
    pitfalls: '误把 $x\\in M$ 的范围也否定；把“$>$”否定成“$<$”漏掉“$=$”。',
  },

  // 第3章 不等式
  {
    id: 'kp_ineq_prop',
    name: '不等式性质与作差放缩',
    grade: 1,
    book: '必修第一册',
    chapter: '第3章 不等式',
    logicTrack: '集合逻辑与不等式',
    logicOrder: 7,
    prereqIds: ['kp_set_ops'],
    concepts: '不等式的基本性质、作差/作商比较法、糖水不等式与线性组合范围。',
    formulas: ['a>b,\\, c<0\\Rightarrow ac<bc', 'a>b>0,\\, c>d>0\\Rightarrow \\dfrac{a}{d}>\\dfrac{b}{c}'],
    solvingMethods: [
      {
        title: '作差变形定号法',
        trigger: '比较两个含参代数式大小或证明不等式',
        steps: [
          '作差 $A-B$，通过通分、配方或因式分解化为若干因式乘积/平方和形式',
          '结合题设范围逐个判断各因式正负号，得出 $A-B$ 的符号',
        ],
      },
      {
        title: '整体待定系数法求范围',
        trigger: '已知 $a+b$ 与 $a-b$ 的范围，求 $ma+nb$ 的范围',
        steps: [
          '严禁先分别解 $a$、$b$ 范围再相加（会放大误差）',
          '设 $ma+nb = x(a+b)+y(a-b)$，对比系数解出 $x,y$',
          '用同向可加性一次性合并得到精确边界',
        ],
      },
    ],
    pitfalls: '同向不等式直接相减或相除；未知正负就两边同乘变量导致符号错。',
  },
  {
    id: 'kp_ineq_basic',
    name: '基本不等式与“1的代换”',
    grade: 1,
    book: '必修第一册',
    chapter: '第3章 不等式',
    logicTrack: '集合逻辑与不等式',
    logicOrder: 8,
    prereqIds: ['kp_ineq_prop'],
    concepts: '基本不等式 $\\sqrt{ab}\\le \\frac{a+b}{2}$，核心条件是“一正、二定、三相等”。',
    formulas: ['\\sqrt{ab}\\le \\dfrac{a+b}{2}\\le \\sqrt{\\dfrac{a^2+b^2}{2}}\\;(a,b>0)', 'a+b\\ge 2\\sqrt{ab}\\;(\\text{当且仅当 } a=b \\text{ 取等})'],
    solvingMethods: [
      {
        title: '“1的代换”乘积展开法',
        trigger: '已知 $px+qy=k$（$x,y>0$），求 $\\frac{m}{x}+\\frac{n}{y}$ 的最小值',
        steps: [
          '将目标式乘以 $\\frac{px+qy}{k}$（等价于乘 $1$）并全部展开',
          '展开后分离出常数项与互为倒数结构 $\\frac{py}{x}+\\frac{qx}{y}$',
          '应用基本不等式求下界，并把取等方程代回原约束验证 $x,y>0$',
        ],
      },
      {
        title: '三步核验法（防假最值）',
        trigger: '任何准备用基本不等式求最值的题',
        steps: [
          '一正：确认两项严格大于 $0$（为负时先整体提负号）',
          '二定：确认乘积或和必须是与变量无关的常数',
          '三相等：解出取等时的变量值，验证是否落在题目定义域内',
        ],
      },
    ],
    pitfalls: '忘记验证取等条件是否同时满足或是否落入定义域；变量有负号时直接套公式。',
  },
  {
    id: 'kp_ineq_basic_var',
    name: '基本不等式配凑、消元与对勾函数',
    grade: 1,
    book: '必修第一册',
    chapter: '第3章 不等式',
    logicTrack: '集合逻辑与不等式',
    logicOrder: 9,
    prereqIds: ['kp_ineq_basic'],
    concepts: '不直接出现定值时的配凑变形、双变量消元换元以及取等失败时转用对勾函数单调性。',
    formulas: ['f(x)=x+\\dfrac{k}{x}\\;(k>0)\\text{ 在 }(0,\\sqrt{k}]\\text{ 减},\\;[\\sqrt{k},+\\infty)\\text{ 增}', 'ab\\le\\left(\\dfrac{a+b}{2}\\right)^2'],
    solvingMethods: [
      {
        title: '凑项/整体换元法',
        trigger: '分母含 $(x+a)$、$(x-a)$ 等偏移结构（如 $x+\\frac{4}{x-1}$）',
        steps: [
          '强行配出与分母完全相同的整体：$(x-1)+\\frac{4}{x-1}+1$',
          '确认 $(x-1)>0$ 后用基本不等式，最后记得把常数补回',
        ],
      },
      {
        title: '和积互化一元不等式法',
        trigger: '已知 $a+b+ab=c$ 或含 $a^2+b^2$ 与 $ab$ 的混合等式，求 $a+b$ 或 $ab$ 范围',
        steps: [
          '设 $t=a+b$ 或 $t=ab$，利用 $ab\\le\\frac{(a+b)^2}{4}$ 把另一量消掉',
          '解出关于 $t$ 的一元二次不等式并保留 $t>0$ 限制',
        ],
      },
      {
        title: '对勾函数救场法',
        trigger: '用基本不等式算出取等点不在给定区间内',
        steps: [
          '设 $t$ 为凑出的整体，求 $t$ 的实际取值区间',
          '画对勾函数 $y=t+\\frac{k}{t}$ 草图，看实际区间落在拐点 $\\sqrt{k}$ 左侧还是右侧，取端点值作最值',
        ],
      },
    ],
    pitfalls: '连续两次使用基本不等式时，两次取等条件不一致导致最值虚假。',
  },
  {
    id: 'kp_ineq_quad',
    name: '一元二次与含参不等式',
    grade: 1,
    book: '必修第一册',
    chapter: '第3章 不等式',
    logicTrack: '集合逻辑与不等式',
    logicOrder: 10,
    prereqIds: ['kp_ineq_prop'],
    concepts: '“三个二次”（二次函数、二次方程、二次不等式）的转化关系与含参分类讨论。',
    formulas: ['\\Delta=b^2-4ac,\\quad x_1+x_2=-\\dfrac{b}{a},\\quad x_1x_2=\\dfrac{c}{a}'],
    solvingMethods: [
      {
        title: '含参二次不等式四步讨论法',
        trigger: '解 $ax^2+bx+c>0$（系数或两根含参数）',
        steps: [
          '第一步看最高次项系数 $a$：先讨论 $a=0$（退化为一次），再分 $a>0$ 与 $a<0$',
          '第二步尝试十字相乘因式分解；分解不了再看 $\\Delta$ 符号',
          '第三步比两根大小（$x_1<x_2$、$x_1=x_2$、$x_1>x_2$）',
          '第四步按“大于取两边，小于取中间”（$a>0$）写出各情形解集',
        ],
      },
      {
        title: '一元二次恒成立判别法',
        trigger: '$ax^2+bx+c>0$ 在 $\\mathbb{R}$ 上恒成立求 $a$ 范围',
        steps: [
          '先单独检验 $a=0$ 时常数是否 $>0$（常有解！）',
          '当 $a\\neq 0$ 时列不等式组：$a>0$ 且 $\\Delta<0$',
        ],
      },
    ],
    pitfalls: '忘记讨论二次项系数 $a=0$；区间恒成立问题误直接用全实数 $\\Delta<0$。',
  },
  {
    id: 'kp_ineq_frac',
    name: '分式、高次与绝对值不等式',
    grade: 1,
    book: '必修第一册',
    chapter: '第3章 不等式',
    logicTrack: '集合逻辑与不等式',
    logicOrder: 11,
    prereqIds: ['kp_ineq_quad'],
    concepts: '分式不等式的整式等价转化、高次不等式穿针引线法与绝对值不等式几何/分段解法。',
    formulas: ['\\dfrac{f(x)}{g(x)}\\ge 0 \\iff f(x)g(x)\\ge 0 \\text{ 且 } g(x)\\neq 0', '|x|<a\\iff -a<x<a,\\quad |x|>a\\iff x>a\\text{ 或 }x<-a'],
    solvingMethods: [
      {
        title: '移项通分整式化法',
        trigger: '解 $\\frac{f(x)}{g(x)}\\ge k$（右侧不是 $0$）',
        steps: [
          '严禁直接两边同乘 $g(x)$，先把 $k$ 移到左边通分化为 $\\frac{h(x)}{g(x)}\\ge 0$',
          '转化为整式乘积 $h(x)g(x)\\ge 0$，并显式标出分母 $g(x)\\neq 0$',
        ],
      },
      {
        title: '奇穿偶回穿针引线法',
        trigger: '解因式分解后的高次不等式 $(x-x_1)(x-x_2)^2\\cdots > 0$',
        steps: [
          '确保每个因式中 $x$ 系数均为正，标出全部零点',
          '从右上方开始向左穿，遇奇数次根穿过数轴，遇偶数次根反弹不穿',
          '取曲线在数轴上方（$>0$）或下方（$<0$）的区间并核验端点',
        ],
      },
    ],
    pitfalls: '忘记排除分母为 $0$ 的零点；偶次重根直接穿透导致解集区间错乱。',
  },

  // 第4章 指数与对数
  {
    id: 'kp_exp_rules',
    name: '根式与分数指数幂运算',
    grade: 1,
    book: '必修第一册',
    chapter: '第4章 指数与对数',
    logicTrack: '函数与导数主线',
    logicOrder: 1,
    prereqIds: ['kp_ineq_prop'],
    concepts: 'n 次方根性质、分数指数幂与有理/实数指数幂运算法则。',
    formulas: ['a^{\\frac{m}{n}}=\\sqrt[n]{a^m}\\;(a>0),\\quad a^r a^s=a^{r+s}', '(\\sqrt[n]{a^n})=\\begin{cases} a & (n\\text{为奇}) \\\\ |a| & (n\\text{为偶}) \\end{cases}'],
    solvingMethods: [
      {
        title: '根式全化分数幂法',
        trigger: '多层根号嵌套与乘除混合化简求值',
        steps: [
          '把所有小数、负指数、根式统一化成底数为质数的分数指数幂',
          '按同底数幂相加减合并指数，最后再化简出最简值',
        ],
      },
      {
        title: '对称式整体平方/立方',
        trigger: '已知 $a^x+a^{-x}=m$，求 $a^{2x}+a^{-2x}$ 或 $a^{x/2}+a^{-x/2}$',
        steps: [
          '利用 $a^x\\cdot a^{-x}=1$，直接对已知式平方或开方',
          '注意 $a^{x/2}+a^{-x/2}>0$，开平方时舍弃负根',
        ],
      },
    ],
    pitfalls: '把偶次根式 $\\sqrt[n]{a^n}$ 直接脱成 $a$ 而漏掉绝对值 $|a|$。',
  },
  {
    id: 'kp_log_rules',
    name: '对数运算与换底公式',
    grade: 1,
    book: '必修第一册',
    chapter: '第4章 指数与对数',
    logicTrack: '函数与导数主线',
    logicOrder: 2,
    prereqIds: ['kp_exp_rules'],
    concepts: '对数的定义、指对互化、积商幂运算法则及换底公式。',
    formulas: ['\\log_a(MN)=\\log_a M+\\log_a N,\\quad \\log_{a^m}b^n=\\dfrac{n}{m}\\log_a b', '\\log_a b=\\dfrac{\\ln b}{\\ln a},\\quad \\log_a b\\cdot\\log_b c=\\log_a c'],
    solvingMethods: [
      {
        title: '统一换底约分法',
        trigger: '不同底数的对数连乘、相加或出现 $\\log_a b\\cdot\\log_b c$',
        steps: [
          '全部用换底公式写成 $\\frac{\\ln(\\text{真数})}{\\ln(\\text{底数})}$',
          '把底数与真数分解质因数后，将指数提到对数前直接交叉约分',
        ],
      },
      {
        title: '指对互化连等换元法',
        trigger: '已知 $2^a=3^b=6^c$ 求 $\\frac{1}{a}+\\frac{1}{b}$ 等关系',
        steps: [
          '设连等式等于常数 $k$（$k>0,k\\neq 1$），反解 $a=\\log_2 k, b=\\log_3 k$',
          '用换底倒数 $\\frac{1}{a}=\\log_k 2$ 把所求化为同底对数相加',
        ],
      },
    ],
    pitfalls: '误写成 $\\log_a(M+N)=\\log_a M+\\log_a N$；化简过程漏掉真数必须大于 0。',
  },

  // 第5章 函数概念与性质
  {
    id: 'kp_func_domain',
    name: '函数定义域与值域求法',
    grade: 1,
    book: '必修第一册',
    chapter: '第5章 函数概念与性质',
    logicTrack: '函数与导数主线',
    logicOrder: 3,
    prereqIds: ['kp_set_ops', 'kp_ineq_frac'],
    concepts: '具体与抽象函数的定义域求解原则，以及常用函数值域求法。',
    formulas: ['\\text{分母}\\neq 0,\\; \\text{偶次根下}\\ge 0,\\; \\text{真数}>0,\\; 0^0\\text{无意义}'],
    solvingMethods: [
      {
        title: '抽象定义域“括号同范围”法',
        trigger: '已知 $f(g(x))$ 的定义域，求 $f(h(x))$ 的定义域',
        steps: [
          '牢记：定义域永远只指自变量 $x$ 的取值范围',
          '先由 $x$ 的范围算出括号内 $g(x)$ 的值域，即为外层 $f$ 的接受范围',
          '再令 $h(x)$ 落入同一范围，反解出新的 $x$ 范围',
        ],
      },
      {
        title: '值域三招（换元/分离/判别式）',
        trigger: '求分式、根式或二次复合函数的值域',
        steps: [
          '一次分式 $\\frac{ax+b}{cx+d}$ 用分离常数法；形如 $x+\\sqrt{1-x}$ 用换元法（必标新元范围）',
          '二次分式 $\\frac{ax^2+bx+c}{dx^2+ex+f}$ 去分母后用判别式 $\\Delta\\ge 0$ 或除以 $x$ 化对勾',
        ],
      },
    ],
    pitfalls: '换元法未标新元 $t$ 的取值范围；把定义域写成不等式而未写成集合或区间形式。',
  },
  {
    id: 'kp_func_expr',
    name: '函数解析式与分段函数',
    grade: 1,
    book: '必修第一册',
    chapter: '第5章 函数概念与性质',
    logicTrack: '函数与导数主线',
    logicOrder: 4,
    prereqIds: ['kp_func_domain'],
    concepts: '求解函数解析式的四大通法以及分段函数的求值、解不等式与单调性衔接。',
    formulas: ['f(g(x))=h(x)\\xrightarrow{t=g(x)} f(t)'],
    solvingMethods: [
      {
        title: '解析式四法速选',
        trigger: '题目给出函数方程或复合式要求写出 $f(x)$',
        steps: [
          '已知函数类型（一次/二次）→ 待定系数法',
          '给 $f(g(x))$ 求 $f(x)$ → 换元法（注明新元定义域）或配凑法',
          '同时含 $f(x)$ 与 $f(-x)$ 或 $f(\\frac{1}{x})$ → 构造方程组消去多余项',
        ],
      },
      {
        title: '分段函数“逐段分类 + 取并”法',
        trigger: '解含分段函数的方程 $f(x)=a$ 或不等式 $f(x)>a$',
        steps: [
          '按分界点分别写出“区间条件 $\\land$ 对应表达式解集”',
          '每段各自求交集，最后把所有段的结果取并集',
          '若问分段函数在 $\\mathbb{R}$ 上递增，除了各段递增，务必补上分界点“左段端点 $\\le$ 右段端点”',
        ],
      },
    ],
    pitfalls: '分段函数复合求值 $f(f(x_0))$ 从内往外漏看区间；全局单调漏写分界点衔接不等式。',
  },
  {
    id: 'kp_func_mono',
    name: '函数单调性与复合函数',
    grade: 1,
    book: '必修第一册',
    chapter: '第5章 函数概念与性质',
    logicTrack: '函数与导数主线',
    logicOrder: 5,
    prereqIds: ['kp_func_expr'],
    concepts: '单调性的定义证明、图象特征、复合函数“同增异减”法则与区间最值。',
    formulas: ['\\dfrac{f(x_1)-f(x_2)}{x_1-x_2}>0 \\iff f(x)\\text{ 单调递增}', '(x_1-x_2)(f(x_1)-f(x_2))<0 \\iff f(x)\\text{ 单调递减}'],
    solvingMethods: [
      {
        title: '复合函数“先域后同异”法',
        trigger: '求 $y=f(g(x))$ 的单调区间（如 $\\log_2(x^2-2x-3)$）',
        steps: [
          '第一步永远先求定义域（如真数 $x^2-2x-3>0$）',
          '分别判断外层 $f(u)$ 与内层 $u=g(x)$ 在各段的增减性',
          '同增同减则复合增，一增一减则复合减，最后与定义域取交集',
        ],
      },
      {
        title: '单调性定义脱 $f$ 法',
        trigger: '已知函数增减性，解 $f(A)>f(B)$ 或给 $(x_1-x_2)(f(x_1)-f(x_2))>0$',
        steps: [
          '先识别条件等价于增函数还是减函数',
          '将 $A, B$ 分别卡入定义域并按增减性决定去 $f$ 后不等号是否变向',
        ],
      },
    ],
    pitfalls: '把两个独立递增区间用“$\\cup$”连接（应写“和”或逗号）；复合函数漏掉定义域限制。',
  },
  {
    id: 'kp_func_parity',
    name: '奇偶性判定与不等式脱 $f$',
    grade: 1,
    book: '必修第一册',
    chapter: '第5章 函数概念与性质',
    logicTrack: '函数与导数主线',
    logicOrder: 6,
    prereqIds: ['kp_func_mono'],
    concepts: '奇函数、偶函数的定义、图象特征以及奇偶函数乘积/复合的奇偶规则。',
    formulas: ['\\text{奇: } f(-x)=-f(x);\\quad \\text{偶: } f(-x)=f(x)=f(|x|)', '\\text{奇}\\times\\text{奇}=\\text{偶},\\quad \\text{奇}\\times\\text{偶}=\\text{奇}'],
    solvingMethods: [
      {
        title: '“定义域优先”判奇偶法',
        trigger: '判断函数奇偶性或已知奇偶求参数',
        steps: [
          '先查定义域是否关于原点对称（不对称直接判定非奇非偶）',
          '再化简 $f(-x)$ 与 $\\pm f(x)$ 比较；已知奇函数且 $0$ 在定义域内可立刻用 $f(0)=0$ 求参并代回验算',
        ],
      },
      {
        title: '偶函数加绝对值脱 $f$ 法',
        trigger: '偶函数 $f(x)$ 在 $[0,+\\infty)$ 单调，解 $f(2x-1)>f(x+2)$',
        steps: [
          '利用 $f(x)=f(|x|)$ 把两边都改写成非负自变量：$f(|2x-1|)>f(|x+2|)$',
          '根据在 $[0,+\\infty)$ 上的增减性去掉 $f$，再两边平方轻松解不等式',
        ],
      },
    ],
    pitfalls: '未验 $0\\in D$ 就直接写 $f(0)=0$；解偶函数不等式忘记加绝对值漏掉负半轴解。',
  },
  {
    id: 'kp_func_sym',
    name: '对称性与周期性综合',
    grade: 1,
    book: '必修第一册',
    chapter: '第5章 函数概念与性质',
    logicTrack: '函数与导数主线',
    logicOrder: 7,
    prereqIds: ['kp_func_parity'],
    concepts: '抽象函数的轴对称、中心对称识别，以及双对称性推导周期的经典结论。',
    formulas: ['f(a+x)=f(b-x)\\Rightarrow \\text{对称轴 } x=\\dfrac{a+b}{2}', 'f(a+x)+f(b-x)=2c\\Rightarrow \\text{中心}\\left(\\dfrac{a+b}{2},c\\right)'],
    solvingMethods: [
      {
        title: '双对称推周期口诀法',
        trigger: '同时给出两个对称条件或 $f(x+a)=-f(x)$ 求 $f(2026)$',
        steps: [
          '判符号看对称：$x$ 一正一负是轴对称（同号是周期），函数值一正一负是中心对称',
          '记周期公式：双轴 $T=2|a-b|$；双中心 $T=2|a-b|$；一轴一中心 $T=4|a-b|$；$f(x+a)=-f(x)\\Rightarrow T=2a$',
          '把大自变量按周期减去 $kT$ 落回已知区间代入求解',
        ],
      },
      {
        title: '奇偶平移还原法',
        trigger: '已知 $f(x+a)$ 为奇函数或偶函数，求原函数 $f(x)$ 对称性',
        steps: [
          '记住“自变量加减只平移对称位置”：$f(x+a)$ 为偶 $\\Rightarrow f(x)$ 关于 $x=a$ 对称',
          '$f(x+a)+b$ 为奇 $\\Rightarrow f(x)$ 关于点 $(a,-b)$ 中心对称',
        ],
      },
    ],
    pitfalls: '混淆周期式 $f(x+a)=f(x+b)$ 与对称式 $f(a+x)=f(b-x)$（看括号里 $x$ 同号还是异号）。',
  },

  // 第6章 幂函数、指数函数和对数函数
  {
    id: 'kp_func_power',
    name: '幂函数图象与性质',
    grade: 1,
    book: '必修第一册',
    chapter: '第6章 幂函数、指数函数和对数函数',
    logicTrack: '函数与导数主线',
    logicOrder: 8,
    prereqIds: ['kp_exp_rules', 'kp_func_parity'],
    concepts: '幂函数 $y=x^\\alpha$ 的定义与常见指数（$\\pm1, 2, 3, \\frac{1}{2}$）在第一象限及全定义域的图象特征。',
    formulas: ['y=x^\\alpha\\;(\\alpha>0\\text{ 第一象限增且过}(0,0);\\;\\alpha<0\\text{ 减})'],
    solvingMethods: [
      {
        title: '“作竖线 $x=2$”比指数法',
        trigger: '看图判断多个幂函数指数 $\\alpha$ 的大小顺序',
        steps: [
          '在第一象限画竖直线 $x=2$',
          '从下往上交点对应的函数指数 $\\alpha$ 严格递增',
        ],
      },
      {
        title: '分数指数奇偶速判法',
        trigger: '已知 $\\alpha=\\frac{m}{n}$（最简分数），确定定义域与奇偶性',
        steps: [
          '分母 $n$ 偶数 → 定义域不含负数（非奇非偶）',
          '分母 $n$ 奇数 → 分子 $m$ 奇则奇函数，分子 $m$ 偶则偶函数',
        ],
      },
    ],
    pitfalls: '误把 $y=2x^3$ 当幂函数（前面系数必须为 1）；忽略 $\\alpha\\le 0$ 时不过 $(0,0)$。',
  },
  {
    id: 'kp_func_explog',
    name: '指数函数图象与性质',
    grade: 1,
    book: '必修第一册',
    chapter: '第6章 幂函数、指数函数和对数函数',
    logicTrack: '函数与导数主线',
    logicOrder: 9,
    prereqIds: ['kp_exp_rules', 'kp_func_mono'],
    concepts: '指数函数 $y=a^x$（$a>0,a\\neq 1$）的定义域、值域、单调性、过定点 $(0,1)$ 与底数对图象的影响。',
    formulas: ['y=a^x\\;(\\text{值域 }(0,+\\infty),\\text{ 定点 }(0,1))', 'a>1\\text{ 递增};\\quad 0<a<1\\text{ 递减}'],
    solvingMethods: [
      {
        title: '定点捕捉法',
        trigger: '求 $y=k\\cdot a^{mx+n}+b$ 恒过的定点',
        steps: [
          '令指数部分 $mx+n=0$ 解出 $x_0$',
          '因 $a^0=1$，直接得出 $y_0=k+b$，定点为 $(x_0,k+b)$',
        ],
      },
      {
        title: '换元二次化最值法',
        trigger: '形如 $y=4^x-2^{x+1}+3$ 的指数复合最值或不等式',
        steps: [
          '设 $t=2^x$（牢记 $t>0$），原式变为二次函数 $y=t^2-2t+3$',
          '根据 $x$ 的范围先确定 $t$ 的区间，再求二次函数最值',
        ],
      },
    ],
    pitfalls: '忽略 $a^x>0$ 的隐含范围；底数含参时忘记分 $0<a<1$ 和 $a>1$ 两类讨论。',
  },
  {
    id: 'kp_func_log',
    name: '对数函数图象与性质',
    grade: 1,
    book: '必修第一册',
    chapter: '第6章 幂函数、指数函数和对数函数',
    logicTrack: '函数与导数主线',
    logicOrder: 10,
    prereqIds: ['kp_log_rules', 'kp_func_explog'],
    concepts: '对数函数 $y=\\log_a x$ 与指数函数 $y=a^x$ 互为反函数（图象关于 $y=x$ 对称），过定点 $(1,0)$。',
    formulas: ['y=\\log_a x\\;(\\text{定义域 }(0,+\\infty),\\text{ 定点 }(1,0))', 'a^x=b\\text{ 与 }\\log_a x=b\\text{ 反函数关于 }y=x\\text{ 对称}'],
    solvingMethods: [
      {
        title: '反函数对称交点法',
        trigger: '同时出现 $e^x$ 与 $\\ln x$（或 $a^x$ 与 $\\log_a x$）与直线 $x+y=c$ 的交点',
        steps: [
          '识别 $y=a^x$ 与 $y=\\log_a x$ 关于 $y=x$ 对称，而 $x+y=c$ 垂直于 $y=x$',
          '两交点 $(x_1,y_1)$ 与 $(x_2,y_2)$ 必满足 $x_1=y_2$ 且 $x_1+x_2=c$',
        ],
      },
      {
        title: '含绝对值对数等值关系法',
        trigger: '已知 $|\\log_a x_1|=|\\log_a x_2|$（$x_1<x_2$）求范围或最值',
        steps: [
          '去绝对值必得 $\\log_a x_1=-\\log_a x_2$',
          '立即推导出经典乘积结论 $x_1\\cdot x_2=1$，再配合对勾函数或二次函数消元',
        ],
      },
    ],
    pitfalls: '解对数不等式忘记把“真数 $>0$”写进最终交集；令对数真数等于 $0$ 求定点（应令真数 $=1$）。',
  },
  {
    id: 'kp_func_compare',
    name: '指对幂比较大小专题',
    grade: 1,
    book: '必修第一册',
    chapter: '第6章 幂函数、指数函数和对数函数',
    logicTrack: '函数与导数主线',
    logicOrder: 11,
    prereqIds: ['kp_func_power', 'kp_func_explog', 'kp_func_log'],
    concepts: '高考高频小题：综合运用中间值、函数单调性、糖水不等式与近似放缩比较指对幂大小。',
    formulas: ['0,\\;\\dfrac{1}{2},\\;1\\text{ 常用中间值};\\quad \\log_a b<\\log_{a+m}(b+m)\\;(0<b<a,m>0)'],
    solvingMethods: [
      {
        title: '中间值快速分堆法',
        trigger: '三个指/对/幂混合数比较大小（底数与真数都不同）',
        steps: [
          '先判断每个数与 $0$ 和 $1$ 的大小（同大于 1 或同小于 1）',
          '若仍在同一区间，进一步尝试与 $\\frac{1}{2}$、$\\frac{1}{3}$ 或 $2$ 比较分层',
        ],
      },
      {
        title: '同构构造函数法',
        trigger: '数值高度接近、中间值无法分开',
        steps: [
          '把各数改写成同一函数在相邻自变量处的取值，如 $f(x)=\\frac{\\ln x}{x}$',
          '判断 $f(x)$ 在该区间的单调性（如 $\\frac{\\ln x}{x}$ 在 $(e,+\\infty)$ 减）直接得大小',
        ],
      },
    ],
    pitfalls: '底数在 $(0,1)$ 区间时比较指数/对数忘记反向变号。',
  },

  // 第7章 三角函数
  {
    id: 'kp_trig_rad',
    name: '任意角、弧度制与扇形公式',
    grade: 1,
    book: '必修第一册',
    chapter: '第7章 三角函数',
    logicTrack: '三角与解三角形',
    logicOrder: 1,
    prereqIds: [],
    concepts: '终边相同的角、象限角、弧度制互化以及扇形弧长面积公式。',
    formulas: ['\\pi\\text{ rad}=180^\\circ,\\quad l=|\\alpha|r', 'S_{\\text{扇}}=\\dfrac{1}{2}lr=\\dfrac{1}{2}|\\alpha|r^2'],
    solvingMethods: [
      {
        title: '扇形周长固定求最大面积法',
        trigger: '已知扇形周长 $C=2r+l$ 为定值，求最大面积',
        steps: [
          '将面积写成 $S=\\frac{1}{2}lr=\\frac{1}{2}r(C-2r)$',
          '用基本不等式或二次函数顶点得出：$l=2r$（即圆心角 $\\alpha=2\\text{ rad}$）时面积最大为 $\\frac{C^2}{16}$',
        ],
      },
      {
        title: '半角象限八卦图法',
        trigger: '已知 $\\alpha$ 在第几象限，求 $\\frac{\\alpha}{2}$ 所在象限',
        steps: [
          '写出 $2k\\pi+\\theta_1<\\alpha<2k\\pi+\\theta_2$，整体除以 $2$ 得到 $k\\pi+\\frac{\\theta_1}{2}<\\frac{\\alpha}{2}<k\\pi+\\frac{\\theta_2}{2}$',
          '分别取 $k$ 为偶数与奇数读出两个对角象限',
        ],
      },
    ],
    pitfalls: '角度值直接代入 $l=|\\alpha|r$（必须先转成弧度）；漏写 $2k\\pi$ 周期项。',
  },
  {
    id: 'kp_trig_def',
    name: '三角函数定义与同角关系',
    grade: 1,
    book: '必修第一册',
    chapter: '第7章 三角函数',
    logicTrack: '三角与解三角形',
    logicOrder: 2,
    prereqIds: ['kp_trig_rad'],
    concepts: '单位圆与终边坐标定义三角函数值、各象限符号与同角基本平方/商关系。',
    formulas: ['\\sin^2\\alpha+\\cos^2\\alpha=1,\\quad \\tan\\alpha=\\dfrac{\\sin\\alpha}{\\cos\\alpha}', '(\\sin\\alpha\\pm\\cos\\alpha)^2=1\\pm 2\\sin\\alpha\\cos\\alpha'],
    solvingMethods: [
      {
        title: '弦切齐次互化法',
        trigger: '已知 $\\tan\\alpha$，求关于 $\\sin\\alpha, \\cos\\alpha$ 的分式或二次齐次式',
        steps: [
          '整式齐次式先在分母补一个“$1=\\sin^2\\alpha+\\cos^2\\alpha$”',
          '分子分母同除 $\\cos\\alpha$（一次）或 $\\cos^2\\alpha$（二次），全部变成 $\\tan\\alpha$ 代值秒算',
        ],
      },
      {
        title: '“知一求二”平方桥法',
        trigger: '题目涉及 $\\sin\\alpha\\pm\\cos\\alpha$ 与 $\\sin\\alpha\\cos\\alpha$ 互求',
        steps: [
          '直接平方利用 $1\\pm 2\\sin\\alpha\\cos\\alpha$',
          '开方定正负时务必结合 $\\alpha$ 所在象限判断（常用 $\\alpha\\in(0,\\frac{\\pi}{4})$ 时 $\\cos>\\sin$）',
        ],
      },
    ],
    pitfalls: '终边上点坐标含参数 $P(a,-2a)$ 时忘记分 $a>0$ 与 $a<0$ 讨论符号。',
  },
  {
    id: 'kp_trig_induce',
    name: '诱导公式化简与求值',
    grade: 1,
    book: '必修第一册',
    chapter: '第7章 三角函数',
    logicTrack: '三角与解三角形',
    logicOrder: 3,
    prereqIds: ['kp_trig_def'],
    concepts: '形如 $k\\cdot\\frac{\\pi}{2}\\pm\\alpha$ 的诱导公式，核心口诀“奇变偶不变，符号看象限”。',
    formulas: ['\\sin(\\dfrac{\\pi}{2}-\\alpha)=\\cos\\alpha,\\quad \\cos(\\pi-\\alpha)=-\\cos\\alpha', '\\sin(\\pi+\\alpha)=-\\sin\\alpha,\\quad \\tan(\\pi-\\alpha)=-\\tan\\alpha'],
    solvingMethods: [
      {
        title: '“奇变偶不变，符号看象限”三步法',
        trigger: '化简 $\\sin(\\frac{3\\pi}{2}+\\alpha)$、$\\cos(5\\pi-\\alpha)$ 等任意角表达式',
        steps: [
          '把 $k\\cdot\\frac{\\pi}{2}$ 中的 $k$ 算清：奇数换函数名（正余弦互变），偶数函数名不变',
          '把 $\\alpha$ 无条件当成锐角，判断原式角度所在象限',
          '用原函数名在该象限的正负号作为最终结果符号',
        ],
      },
      {
        title: '整体配角凑互补/互余法',
        trigger: '已知 $\\sin(\\alpha-\\frac{\\pi}{6})=m$，求 $\\cos(\\frac{2\\pi}{3}-\\alpha)$',
        steps: [
          '算两角之和或之差看是否等于 $\\frac{\\pi}{2}$、$\\pi$ 或 $\\frac{3\\pi}{2}$',
          '用已知角表示目标角（如 $\\frac{2\\pi}{3}-\\alpha=\\frac{\\pi}{2}-(\\alpha-\\frac{\\pi}{6})$），一步出答案',
        ],
      },
    ],
    pitfalls: '“符号看象限”时误看变名后的新函数；配角时正负号抄错。',
  },
  {
    id: 'kp_trig_graph',
    name: '三角函数图象变换与解析式',
    grade: 1,
    book: '必修第一册',
    chapter: '第7章 三角函数',
    logicTrack: '三角与解三角形',
    logicOrder: 4,
    prereqIds: ['kp_trig_induce', 'kp_func_parity'],
    concepts: '$y=A\\sin(\\omega x+\\varphi)+b$ 的平移与伸缩变换规律，以及由图象反求参数。',
    formulas: ['y=A\\sin(\\omega x+\\varphi)+b\\;\\;(A>0,\\omega>0)', '\\text{平移先提}\\omega:\\;\\omega\\left(x\\pm\\dfrac{\\varphi}{\\omega}\\right)'],
    solvingMethods: [
      {
        title: '“左加右减只改 $x$”变换法',
        trigger: '由 $y=\\sin 2x$ 平移得到 $y=\\sin(2x+\\frac{\\pi}{3})$',
        steps: [
          '先伸缩后平移时，务必提取 $\\omega$：$2x+\\frac{\\pi}{3}=2(x+\\frac{\\pi}{6})$，故向左平移 $\\frac{\\pi}{6}$',
          '若先平移后伸缩，则直接按 $x\\to x+\\frac{\\pi}{3}$ 后再将 $x$ 换为 $2x$',
        ],
      },
      {
        title: '五点法反求解析式四步法',
        trigger: '给出三角函数波形图求 $A, \\omega, \\varphi, b$',
        steps: [
          '由最高/最低点算 $A=\\frac{y_{\\max}-y_{\\min}}{2}$、$b=\\frac{y_{\\max}+y_{\\min}}{2}$',
          '看半周期/四分之三周期距离算 $T$，得 $\\omega=\\frac{2\\pi}{T}$',
          '代最高点（相位 $=\\frac{\\pi}{2}+2k\\pi$）或最低点（最稳，不代零点！）结合 $\\varphi$ 范围求出 $\\varphi$',
        ],
      },
    ],
    pitfalls: '忘记先提取 $\\omega$ 直接平移 $\\varphi$；代零点求 $\\varphi$ 时漏判是上升零点还是下降零点。',
  },
  {
    id: 'kp_trig_prop',
    name: '三角函数周期、单调区间与对称性',
    grade: 1,
    book: '必修第一册',
    chapter: '第7章 三角函数',
    logicTrack: '三角与解三角形',
    logicOrder: 5,
    prereqIds: ['kp_trig_graph'],
    concepts: '正弦、余弦、正切函数的周期、单调区间、对称轴/中心及含参 $\\omega$ 范围题。',
    formulas: ['T=\\dfrac{2\\pi}{|\\omega|}\\;(\\tan:\\;T=\\dfrac{\\pi}{|\\omega|})', 'y=\\sin x:\\;\\text{轴 }x=k\\pi+\\dfrac{\\pi}{2},\\;\\text{中心 }(k\\pi,0)'],
    solvingMethods: [
      {
        title: '整体换元 $t=\\omega x+\\varphi$ 法',
        trigger: '求单调区间、值域，或已知在 $[a,b]$ 上单调/有 $n$ 个零点求 $\\omega$ 范围',
        steps: [
          '保证 $\\omega>0$（若为负先用诱导公式提负号到外面）',
          '令 $t=\\omega x+\\varphi$，先算出 $x\\in[a,b]$ 对应的整体区间 $t\\in[\\omega a+\\varphi, \\omega b+\\varphi]$',
          '画标准正弦/余弦单周期波形，把 $t$ 区间卡进目标单调段或卡住第 $n$ 与 $n+1$ 个零点',
        ],
      },
      {
        title: '代回极值判对称轴法',
        trigger: '验证 $x=x_0$ 是否为对称轴、$(x_0,0)$ 是否为对称中心',
        steps: [
          '对称轴必对应函数取到最大值或最小值（$\\sin t=\\pm 1$）',
          '对称中心必对应函数值为 $0$（$\\sin t=0$，正切函数为 $k\\frac{\\pi}{2}$）',
        ],
      },
    ],
    pitfalls: '已知 $\\omega$ 负数直接套公式；求零点个数问题时端点处是否能取等号容易算错。',
  },

  // 第8章 函数应用
  {
    id: 'kp_func_zero',
    name: '函数零点存在定理与二分法',
    grade: 1,
    book: '必修第一册',
    chapter: '第8章 函数应用',
    logicTrack: '函数与导数主线',
    logicOrder: 12,
    prereqIds: ['kp_func_log'],
    concepts: '函数零点（方程根、图象交点横坐标）、零点存在定理与二分法近似求根。',
    formulas: ['f(a)f(b)<0\\text{ 且连续}\\Rightarrow \\exists x_0\\in(a,b),\\, f(x_0)=0'],
    solvingMethods: [
      {
        title: '端点异号 + 单调锁定法',
        trigger: '判断函数零点所在整数区间 $(k, k+1)$',
        steps: [
          '先判断函数在定义域内是否单调且连续',
          '依次代入相邻整数计算函数值符号，找到正负切换的区间 $(k, k+1)$ 即可唯一锁定',
        ],
      },
      {
        title: '二分法精度次数估算',
        trigger: '用二分法求满足精确度 $\\varepsilon$ 的最少次数 $n$',
        steps: [
          '每折半一次区间长度缩小为原来的 $\\frac{1}{2}$',
          '解不等式 $\\frac{b-a}{2^n}<\\varepsilon$ 求最小正整数 $n$',
        ],
      },
    ],
    pitfalls: '误把零点写成点坐标 $(x_0,0)$（零点是实数 $x_0$）；忽略函数间断点。',
  },
  {
    id: 'kp_func_zero_param',
    name: '零点个数与含参范围数形结合',
    grade: 1,
    book: '必修第一册',
    chapter: '第8章 函数应用',
    logicTrack: '函数与导数主线',
    logicOrder: 13,
    prereqIds: ['kp_func_zero', 'kp_func_expr'],
    concepts: '把复杂方程根个数或嵌套函数零点转化为两个熟悉函数图象的交点个数问题。',
    formulas: ['f(x)=g(x)\\iff y=f(x)\\text{ 与 }y=g(x)\\text{ 图象交点}'],
    solvingMethods: [
      {
        title: '拆函数数形结合法',
        trigger: '已知分段函数 $f(x)=k$ 有 3 个/4 个不等实根，求 $k$ 范围或根之和',
        steps: [
          '精准画出 $y=f(x)$ 各段图象，重点标出极值点、渐近线与分界点实/空心值',
          '上下拖动水平直线 $y=k$，卡出交点个数恰为目标数的 $k$ 范围',
          '若问各根之和/积，优先利用图象对称轴（$x_1+x_2=2a$）或绝对值对数乘积（$x_3x_4=1$）',
        ],
      },
      {
        title: '嵌套零点由外向内换元法',
        trigger: '求 $f(f(x))-af(x)+b=0$ 的不同实根个数',
        steps: [
          '令 $t=f(x)$，先解外层方程得几个根 $t_1, t_2$',
          '再看水平线 $y=t_1$ 和 $y=t_2$ 分别与 $y=f(x)$ 产生多少个交点，累加得总根数',
        ],
      },
    ],
    pitfalls: '忽略 $f(x)$ 在分段界点处的空心/实心归属，导致 $k$ 范围边界错开闭。',
  },
];
