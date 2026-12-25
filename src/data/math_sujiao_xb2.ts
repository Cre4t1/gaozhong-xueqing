import type { KpSeed } from './math_sujiao_b1';

export const MATH_SUJIAO_XB2_SEEDS: KpSeed[] = [
  // 第6章 空间向量与立体几何
  {
    id: 'kp_solid_vec_base',
    name: '空间向量运算与共面定理',
    grade: 2,
    book: '选择性必修第二册',
    chapter: '第6章 空间向量与立体几何',
    logicTrack: '平面空间向量与立体几何',
    logicOrder: 10,
    prereqIds: ['kp_vec_dot', 'kp_solid_angle'],
    concepts: '空间向量线性与数量积运算、空间向量基本定理及四点共面充要条件。',
    formulas: ['P,A,B,C\\text{ 共面}\\iff \\overrightarrow{OP}=x\\overrightarrow{OA}+y\\overrightarrow{OB}+z\\overrightarrow{OC}\\;(x+y+z=1)'],
    solvingMethods: [
      {
        title: '“系数和为 1”判四点共面法',
        trigger: '已知空间四点关系或截面交点，求比例 $\\lambda$',
        steps: [
          '选同一空间起点 $O$，将交点向量写成不共面三向量 $\\overrightarrow{OA},\\overrightarrow{OB},\\overrightarrow{OC}$ 的组合',
          '直接令三系数之和 $x+y+z=1$ 解出 $\\lambda$',
        ],
      },
      {
        title: '空间非建系基底法',
        trigger: '斜棱柱或非正四面体中难以找三条两两垂直线，但三条棱长与夹角全已知',
        steps: [
          '以三条共起点棱为基底，算好两两数量积备用',
          '目标线段长或异面夹角全转化为基底数量积展开计算',
        ],
      },
    ],
    pitfalls: '空间向量共面系数和为 $1$ 前提是所有向量必须同一起点 $O$。',
  },
  {
    id: 'kp_solid_vec_norm',
    name: '空间建系与平面法向量速算',
    grade: 2,
    book: '选择性必修第二册',
    chapter: '第6章 空间向量与立体几何',
    logicTrack: '平面空间向量与立体几何',
    logicOrder: 11,
    prereqIds: ['kp_solid_vec_base'],
    concepts: '建立右手空间直角坐标系，规范求解平面法向量并验证垂直关系。',
    formulas: ['\\begin{cases} \\vec{n}\\cdot\\overrightarrow{AB}=0 \\\\ \\vec{n}\\cdot\\overrightarrow{AC}=0 \\end{cases}'],
    solvingMethods: [
      {
        title: '“先证垂直再建系”标准流程',
        trigger: '立体几何大题准备用空间向量求解',
        steps: [
          '先明确写出三条两两垂直线段并给出简要证明（常借助面面垂直性质定理）',
          '按右手螺旋定则建立 $O-xyz$，列出关键顶点坐标（**写完立刻用距离验算一遍**）',
        ],
      },
      {
        title: '法向量“赋整避分数”速算法',
        trigger: '解两个垂直方程求法向量 $\\vec{n}=(x,y,z)$',
        steps: [
          '先挑方程中最简单的那个变量赋值（令为方便约分的非零整数如 $1, 2, \\sqrt{3}$）',
          '算完三个分量后立刻代入**另一个向量**口算点积是否为 $0$，杜绝后续全盘算错',
        ],
      },
    ],
    pitfalls: '坐标系没满足右手系或顶点坐标抄错一个负号，导致整道大题 0 分。',
  },
  {
    id: 'kp_solid_vec_angle',
    name: '空间向量求线面角、二面角',
    grade: 2,
    book: '选择性必修第二册',
    chapter: '第6章 空间向量与立体几何',
    logicTrack: '平面空间向量与立体几何',
    logicOrder: 12,
    prereqIds: ['kp_solid_vec_norm'],
    concepts: '利用方向向量与法向量求异面直线角、线面角与二面角的精准三角公式。',
    formulas: ['\\text{线面角: }\\sin\\theta=\\dfrac{|\\vec{a}\\cdot\\vec{n}|}{|\\vec{a}||\\vec{n}|}', '\\text{二面角: }|\\cos\\varphi|=\\dfrac{|\\vec{n}_1\\cdot\\vec{n}_2|}{|\\vec{n}_1||\\vec{n}_2|}'],
    solvingMethods: [
      {
        title: '“二面角看图定锐钝”核验法',
        trigger: '算完两个法向量余弦值，要求写出二面角的余弦值或正弦值',
        steps: [
          '若问“正弦值”：$\\sin\\varphi=\\sqrt{1-\\cos^2\\varphi}$ 恒为正，无需判锐钝',
          '若问“余弦值”：必须结合图形直观观察二面角是锐角（取正）还是钝角（取负），也可看两法向量是否“一进一出”',
        ],
      },
      {
        title: '三角名防混口诀',
        trigger: '考前或套公式时防止 $\\sin$ 和 $\\cos$ 写反',
        steps: [
          '线线角、面面角（二面角）用 $\\cos$；**唯有线面角用 $\\sin$**（且三者均加绝对值）',
        ],
      },
    ],
    pitfalls: '把线面角误写成 $\\cos\\theta$；题目求锐二面角余弦却忘了加绝对值写出负号。',
  },
  {
    id: 'kp_solid_vec_dist',
    name: '点面距与动点存在性探索',
    grade: 2,
    book: '选择性必修第二册',
    chapter: '第6章 空间向量与立体几何',
    logicTrack: '平面空间向量与立体几何',
    logicOrder: 13,
    prereqIds: ['kp_solid_vec_angle'],
    concepts: '空间点到平面距离、线面平行距离及线段上动点满足特定夹角/垂直的存在性问题。',
    formulas: ['d=\\dfrac{|\\overrightarrow{PA}\\cdot\\vec{n}|}{|\\vec{n}|}', '\\overrightarrow{AM}=\\lambda\\overrightarrow{AB}\\;\\;(0\\le\\lambda\\le 1)'],
    solvingMethods: [
      {
        title: '“单参 $\\lambda$”破解动点存在性',
        trigger: '题干问“在线段 $AB$ 上是否存在点 $M$，使得某角/距离/垂直成立”',
        steps: [
          '设 $\\overrightarrow{AM}=\\lambda\\overrightarrow{AB}$（标注 $\\lambda\\in[0,1]$），轻松写出 $M$ 点坐标（含 $\\lambda$）',
          '把垂直/夹角条件翻译成关于 $\\lambda$ 的方程解出 $\\lambda$',
          '验证 $\\lambda$ 是否落在 $[0,1]$ 内，在则回答“存在”并写位置比例，不在则回答“不存在”',
        ],
      },
      {
        title: '法向量投影求点面距',
        trigger: '求点 $P$ 到已知平面 $\\alpha$（已有法向量 $\\vec{n}$）的距离',
        steps: [
          '在平面 $\\alpha$ 内任选一个坐标最简单的已知点 $A$，写出 $\\overrightarrow{PA}$',
          '直接套公式 $d=\\frac{|\\overrightarrow{PA}\\cdot\\vec{n}|}{|\\vec{n}|}$ 一步出结果',
        ],
      },
    ],
    pitfalls: '忘记检验动点参数 $\\lambda\\in[0,1]$；射线或延长线问题范围误写成 $[0,1]$。',
  },

  // 第7章 计数原理
  {
    id: 'kp_count_base',
    name: '分类加法与分步乘法原理',
    grade: 2,
    book: '选择性必修第二册',
    chapter: '第7章 计数原理',
    logicTrack: '计数原理与概率统计',
    logicOrder: 5,
    prereqIds: ['kp_prob_indep'],
    concepts: '两个基本计数原理的本质区别：“分类相加一步到位，分步相乘环环相扣”。',
    formulas: ['N_{\\text{类}}=m_1+m_2+\\cdots+m_n', 'N_{\\text{步}}=m_1\\times m_2\\times\\cdots\\times m_n'],
    solvingMethods: [
      {
        title: '涂色问题“先特殊后分步”法',
        trigger: '区域/地图涂色，要求相邻区域不同色',
        steps: [
          '从**与最多其他区域相邻**的核心区开始涂色',
          '遇到两个不相邻区域时，必须按“**同色**”和“**不同色**”分成两类分别计算再相加',
        ],
      },
      {
        title: '防重复计数检查法',
        trigger: '选数、路径、配对等复合计数题',
        steps: [
          '分类必须做到“不重不漏”；分步必须保证每一步方法数不随上一步具体选择改变（若改变则需先分类）',
        ],
      },
    ],
    pitfalls: '涂色问题不讨论对角不相邻区域是否同色，导致下一步颜色数不确定算错。',
  },
  {
    id: 'kp_count_perm',
    name: '排列组合经典模型',
    grade: 2,
    book: '选择性必修第二册',
    chapter: '第7章 计数原理',
    logicTrack: '计数原理与概率统计',
    logicOrder: 6,
    prereqIds: ['kp_count_base'],
    concepts: '排列数 $A_n^m$、组合数 $C_n^m$ 及高中必会五大排队分配模型。',
    formulas: ['A_n^m=\\dfrac{n!}{(n-m)!},\\quad C_n^m=\\dfrac{A_n^m}{m!}=C_n^{n-m}'],
    solvingMethods: [
      {
        title: '五大模型对号入座法',
        trigger: '遇到排队、分组分配或相同元素分堆问题',
        steps: [
          '特殊元素/位置 → 优先安排；相邻 → **捆绑法**（捆内再全排）',
          '不相邻 → **插空法**（先排其余，再往空位插）',
          '不同元素分组 → **先分组后分配**（出现 $k$ 个相同人数堆务必除以 $k!$ 去重）',
          '相同元素分不同盒（每盒至少 1）→ **隔板法** $C_{n-1}^{m-1}$',
        ],
      },
      {
        title: '正难则反减法',
        trigger: '出现“至少 1 名女生”“甲乙不都在”等含否定限制',
        steps: [
          '用“无限制总数 $-$ 完全不符合条件数”大幅减少分类数量',
        ],
      },
    ],
    pitfalls: '均匀分组（如 6 人均分 3 组）忘记除以 $3!$；非均匀中局部均匀（如 $2,2,1$）忘记除以 $2!$。',
  },
  {
    id: 'kp_count_binom',
    name: '二项式通项与指定项系数',
    grade: 2,
    book: '选择性必修第二册',
    chapter: '第7章 计数原理',
    logicTrack: '计数原理与概率统计',
    logicOrder: 7,
    prereqIds: ['kp_count_perm'],
    concepts: '二项式展开通项公式，严格区分“二项式系数”与“项的系数”。',
    formulas: ['T_{r+1}=C_n^r a^{n-r} b^r'],
    solvingMethods: [
      {
        title: '“通项定 $r$”标准法',
        trigger: '求展开式中的常数项、$x^k$ 项系数或有理项个数',
        steps: [
          '准确写出通项 $T_{r+1}=C_n^r a^{n-r}b^r$（把负号和系数一起打包进 $b$）',
          '合并 $x$ 的总指数令其等于目标次数（常数项令为 $0$），解出整数 $r\\in[0,n]$ 再代回求系数',
        ],
      },
      {
        title: '双二项乘积“配对凑次”法',
        trigger: '求 $(x+a)(2x-\\frac{1}{x})^5$ 中 $x^2$ 的系数',
        steps: [
          '把前括号拆开（如 $x$ 与 $a$），分别去后括号展开式里找能凑成目标次数的对应项再相加',
        ],
      },
    ],
    pitfalls: '把“二项式系数 $C_n^r$”和“项的系数（含正负与数字因子）”混为一谈；三项式忘记先打包成两项再展开。',
  },
  {
    id: 'kp_count_binom_sum',
    name: '二项式系数性质与赋值法求和',
    grade: 2,
    book: '选择性必修第二册',
    chapter: '第7章 计数原理',
    logicTrack: '计数原理与概率统计',
    logicOrder: 8,
    prereqIds: ['kp_count_binom'],
    concepts: '二项式系数对称性与最大值位置，以及展开式系数和的赋值法。',
    formulas: ['C_n^0+C_n^1+\\cdots+C_n^n=2^n', 'C_n^0+C_n^2+\\cdots=C_n^1+C_n^3+\\cdots=2^{n-1}'],
    solvingMethods: [
      {
        title: '“1、-1、0”万能赋值法',
        trigger: '已知 $(ax+b)^n=a_0+a_1x+\\cdots+a_nx^n$，求各项系数和或奇偶项和',
        steps: [
          '令 $x=0$ 得常数项 $a_0$；令 $x=1$ 得所有系数和 $S_1$',
          '令 $x=-1$ 得交错和 $S_2$',
          '偶项和 $=\\frac{S_1+S_2}{2}$，奇项和 $=\\frac{S_1-S_2}{2}$；若问系数绝对值和，先把 $b$ 的负号改成正号再令 $x=1$',
        ],
      },
      {
        title: '二项式系数最大项定位法',
        trigger: '求展开式中二项式系数最大的项（注意与“项的系数最大”区分）',
        steps: [
          '$n$ 偶则中间一项 $T_{\\frac{n}{2}+1}$ 最大；$n$ 奇则中间两项并列最大',
          '若问“项的系数最大”，则列不等式组 $|c_r|\\ge |c_{r-1}|$ 且 $|c_r|\\ge |c_{r+1}|$ 求解',
        ],
      },
    ],
    pitfalls: '题目问 $a_1+a_2+\\cdots+a_n$ 时忘记减去 $a_0$；令 $x=1$ 漏算前导常数项。',
  },

  // 第8章 概率（选必二）
  {
    id: 'kp_prob_cond',
    name: '条件概率与全概率/贝叶斯公式',
    grade: 2,
    book: '选择性必修第二册',
    chapter: '第8章 概率',
    logicTrack: '计数原理与概率统计',
    logicOrder: 9,
    prereqIds: ['kp_prob_indep', 'kp_count_perm'],
    concepts: '条件概率的缩小样本空间本质、乘法公式、全概率公式与贝叶斯逆概率公式。',
    formulas: ['P(B|A)=\\dfrac{P(AB)}{P(A)}=\\dfrac{n(AB)}{n(A)}', 'P(B)=\\sum_{i=1}^n P(A_i)P(B|A_i)'],
    solvingMethods: [
      {
        title: '“知果求因”贝叶斯模板法',
        trigger: '题目说“已知最终次品/中奖/生病已发生，求它来自甲工厂/第一盒的概率”',
        steps: [
          '先画两级树状图标出各分支概率（每级分支之和为 1）',
          '先用全概率公式把所有通往目标结果的分支乘积相加作**分母**',
          '把指定来源那一条分支乘积作**分子**，一除即得答案',
        ],
      },
      {
        title: '古典缩小样本空间法',
        trigger: '条件概率题中样本点总个数容易直接数清',
        steps: [
          '直接数出事件 $A$ 发生时剩多少样本点作分母，其中同时满足 $B$ 的作分子，比套公式更快更准',
        ],
      },
    ],
    pitfalls: '把 $P(AB)$ 与 $P(B|A)$ 写混；条件概率分母找错基准事件。',
  },
  {
    id: 'kp_prob_rv',
    name: '随机变量分布列、期望与方差',
    grade: 2,
    book: '选择性必修第二册',
    chapter: '第8章 概率',
    logicTrack: '计数原理与概率统计',
    logicOrder: 10,
    prereqIds: ['kp_prob_cond'],
    concepts: '离散型随机变量的取值范围、分布列、数学期望 $E(X)$、方差 $D(X)$ 与线性变换性质。',
    formulas: ['E(X)=\\sum x_i p_i,\\quad D(X)=E(X^2)-[E(X)]^2', 'E(aX+b)=aE(X)+b,\\quad D(aX+b)=a^2D(X)'],
    solvingMethods: [
      {
        title: '分布列“概率和 $=1$”必检法',
        trigger: '解答题第(2)问要求写出 $X$ 的分布列并求期望 $E(X)$',
        steps: [
          '先列清 $X$ **所有可能取值**（尤其检查最小值是否为 $0$ 或最大值是否受总数限制）',
          '逐一算出对应概率，**写完立刻把所有概率相加检验是否等于 $1$**',
          '再套公式计算期望 $E(X)$ 和方差 $D(X)$',
        ],
      },
      {
        title: '方差速算式减负法',
        trigger: '已知期望非整数（如 $\\frac{4}{3}$），手算方差易出错',
        steps: [
          '用 $D(X)=E(X^2)-[E(X)]^2$（先算 $\\sum x_i^2 p_i$ 再减期望平方）往往比定义法好算得多',
        ],
      },
    ],
    pitfalls: '线性变换时错把 $D(aX+b)$ 写成 $aD(X)+b$（正确为 $a^2D(X)$）；分布列漏算概率和不为 $1$ 未发现错误。',
  },
  {
    id: 'kp_prob_dist',
    name: '二项分布与超几何分布辨析',
    grade: 2,
    book: '选择性必修第二册',
    chapter: '第8章 概率',
    logicTrack: '计数原理与概率统计',
    logicOrder: 11,
    prereqIds: ['kp_prob_rv', 'kp_count_binom'],
    concepts: '高频概率大题：严格区分二项分布（有放回/独立重复）与超几何分布（无放回抽样）。',
    formulas: ['X\\sim B(n,p):\\;P(X=k)=C_n^k p^k(1-p)^{n-k},\\;E(X)=np,\\;D(X)=np(1-p)', 'H(N,M,n):\\;P(X=k)=\\dfrac{C_M^k C_{N-M}^{n-k}}{C_N^n},\\;E(X)=n\\dfrac{M}{N}'],
    solvingMethods: [
      {
        title: '“放回看二项，不放回看超几何”辨析法',
        trigger: '抽球、质检、投篮、答题类概率大题',
        steps: [
          '每次试验结果互不影响（有放回/大总体近似/独立重复）→ 二项分布 $B(n,p)$，期望 $np$、方差 $np(1-p)$',
          '小样本无放回一次取 $n$ 个 → 超几何分布，概率用组合数比值，**期望依然等于 $n\\cdot\\frac{M}{N}$**，但方差不可套二项公式',
        ],
      },
      {
        title: '概率最大项比值法',
        trigger: '二项分布 $B(n,p)$ 求 $P(X=k)$ 取最大时的 $k$ 值',
        steps: [
          '直接用结论：计算 $(n+1)p$；非整数则向下取整得唯一 $k$，整数则 $k=(n+1)p$ 与 $(n+1)p-1$ 并列最大',
        ],
      },
    ],
    pitfalls: '把不放回抽样的方差直接套用 $np(1-p)$；漏识别独立重复试验的次数 $n$。',
  },
  {
    id: 'kp_prob_normal',
    name: '正态分布对称性与 $3\\sigma$ 原则',
    grade: 2,
    book: '选择性必修第二册',
    chapter: '第8章 概率',
    logicTrack: '计数原理与概率统计',
    logicOrder: 12,
    prereqIds: ['kp_prob_dist'],
    concepts: '正态曲线 $N(\\mu,\\sigma^2)$ 的均值对称轴、标准差意义及 $3\\sigma$ 概率区间。',
    formulas: ['P(\\mu-\\sigma\\le X\\le\\mu+\\sigma)\\approx 0.6827', 'P(\\mu-2\\sigma\\le X\\le\\mu+2\\sigma)\\approx 0.9545,\\;P(|X-\\mu|\\le 3\\sigma)\\approx 0.9973'],
    solvingMethods: [
      {
        title: '“画钟形曲线对称切半”法',
        trigger: '已知 $X\\sim N(\\mu,\\sigma^2)$ 及某区间概率，求另一对称区间概率',
        steps: [
          '草稿画一条以 $x=\\mu$ 为对称轴的钟形曲线，牢记左右两半面积各为 $0.5$',
          '利用 $P(X<\\mu-a)=P(X>\\mu+a)$ 和 $P(\\mu\\le X\\le\\mu+k\\sigma)=\\frac{1}{2}P(|X-\\mu|\\le k\\sigma)$ 拼出目标面积',
        ],
      },
      {
        title: '第二问嵌套二项分布套路',
        trigger: '正态分布得出某事件概率 $p$ 后，再抽 $n$ 个问恰有/至少几个合格',
        steps: [
          '先用 $3\\sigma$ 原则算出单次达标概率 $p$',
          '立刻识别抽 $n$ 个构成 $Y\\sim B(n,p)$，按二项分布算概率或期望',
        ],
      },
    ],
    pitfalls: '把 $N(\\mu,\\sigma^2)$ 中第二个数误当成 $\\sigma$（如 $N(10,4)$ 中 $\\sigma=2$ 而非 $4$！）。',
  },

  // 第9章 统计（选必二）
  {
    id: 'kp_stat_reg',
    name: '相关系数与线性回归分析',
    grade: 2,
    book: '选择性必修第二册',
    chapter: '第9章 统计',
    logicTrack: '计数原理与概率统计',
    logicOrder: 13,
    prereqIds: ['kp_stat_num', 'kp_prob_normal'],
    concepts: '散点图、样本相关系数 $r$、最小二乘法回归方程与样本中心点性质。',
    formulas: ['\\hat{y}=\\hat{b}x+\\hat{a},\\quad \\hat{b}=\\dfrac{\\sum(x_i-\\bar{x})(y_i-\\bar{y})}{\\sum(x_i-\\bar{x})^2},\\quad \\hat{a}=\\bar{y}-\\hat{b}\\bar{x}'],
    solvingMethods: [
      {
        title: '“必过样本中心点”黄金法则',
        trigger: '已知回归方程或残差求缺失数据、参数或预测值',
        steps: [
          '先算出样本中心点 $(\\bar{x},\\bar{y})$',
          '回归直线必过 $(\\bar{x},\\bar{y})$，直接代入即可解出 $\\hat{a}$ 或表中缺失项',
        ],
      },
      {
        title: '相关性强弱判断',
        trigger: '比较两组模型的拟合优度或相关性强弱',
        steps: [
          '看 $|r|$ 越接近 $1$，线性相关性越强（$r>0$ 正相关，$r<0$ 负相关）',
          '看残差平方和越小，拟合效果越好',
        ],
      },
    ],
    pitfalls: '把 $\\hat{a}$ 和 $\\hat{b}$ 算完忘记写预测结论或把残差符号弄反（残差 $=y_i-\\hat{y}_i$）。',
  },
  {
    id: 'kp_stat_chi',
    name: '非线性回归转化与独立性检验',
    grade: 2,
    book: '选择性必修第二册',
    chapter: '第9章 统计',
    logicTrack: '计数原理与概率统计',
    logicOrder: 14,
    prereqIds: ['kp_stat_reg'],
    concepts: '指数型/幂型/反比例型曲线线性化换元，以及 $2\\times 2$ 列联表 $\\chi^2$ 独立性检验。',
    formulas: ['\\chi^2=\\dfrac{n(ad-bc)^2}{(a+b)(c+d)(a+c)(b+d)}'],
    solvingMethods: [
      {
        title: '非线性曲线“取对数/换元”三步法',
        trigger: '给出拟合模型 $y=c e^{dx}$、$y=c x^d$ 或 $y=a+\\frac{b}{x}$',
        steps: [
          '指数/幂型两边取自然对数 $\\ln y$（令 $z=\\ln y$，幂型同时令 $t=\\ln x$）；反比例型令 $t=\\frac{1}{x}$',
          '用新变量算线性回归得到 $\\hat{z}=\\hat{b}x+\\hat{a}$',
          '最后**必须还原成原变量** $y$ 的表达式（如 $y=e^{\\hat{b}x+\\hat{a}}$）',
        ],
      },
      {
        title: '独立性检验“算值查表规范表述”法',
        trigger: '给 $2\\times 2$ 列联表问“能否认为两变量有关联”',
        steps: [
          '先提出零假设 $H_0$：两变量独立；核对 $a+b+c+d=n$ 后精确算出 $\\chi^2$',
          '对照临界值表 $x_\\alpha$ 写出规范结论：“依据小概率值 $\\alpha$ 的独立性检验，推断两变量有关联，犯错概率不超过 $\\alpha$”',
        ],
      },
    ],
    pitfalls: '非线性拟合算完忘记还原成 $y$ 关于 $x$ 的方程；独立性检验误写成“有 99% 把握一定有关”。',
  },
];
