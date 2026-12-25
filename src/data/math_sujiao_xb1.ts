import type { KpSeed } from './math_sujiao_b1';

export const MATH_SUJIAO_XB1_SEEDS: KpSeed[] = [
  // 第1章 直线与方程
  {
    id: 'kp_line_eq',
    name: '倾斜角、斜率与直线方程',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第1章 直线与方程',
    logicTrack: '解析几何主线',
    logicOrder: 1,
    prereqIds: ['kp_vec_coord'],
    concepts: '倾斜角 $\\theta\\in[0,\\pi)$、斜率公式以及点斜式、斜截式、一般式直线方程。',
    formulas: ['k=\\tan\\theta\\;(\\theta\\neq\\dfrac{\\pi}{2}),\\quad k=\\dfrac{y_2-y_1}{x_2-x_1}', 'Ax+By+C=0'],
    solvingMethods: [
      {
        title: '过定点连线斜率区间法',
        trigger: '直线 $l$ 过定点 $P$ 与线段 $AB$ 相交，求斜率 $k$ 或倾斜角范围',
        steps: [
          '分别计算 $k_{PA}$ 与 $k_{PB}$ 两个边界斜率',
          '画图观察直线绕 $P$ 旋转时是否扫过竖直线（$90^\\circ$）：扫过则斜率取“两头”（$(-\\infty,k_1]\\cup[k_2,+\\infty)$），没扫过则取“中间”',
        ],
      },
      {
        title: '反设直线避斜率讨论法',
        trigger: '过 $x$ 轴定点 $(t,0)$ 作直线与曲线联立',
        steps: [
          '直接设 $x=my+t$（天然包含竖直线 $m=0$，只需单独排除水平线）',
          '减少漏讨论斜率不存在的失分风险',
        ],
      },
    ],
    pitfalls: '忘记 $\\theta=90^\\circ$ 时斜率不存在；截距式漏讨论截距同时为 $0$（过原点）的情形。',
  },
  {
    id: 'kp_line_pos',
    name: '平行垂直、过定点与对称问题',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第1章 直线与方程',
    logicTrack: '解析几何主线',
    logicOrder: 2,
    prereqIds: ['kp_line_eq'],
    concepts: '两直线平行、垂直的系数判定，含参直线系恒过定点，以及点/线对称求解。',
    formulas: ['l_1\\parallel l_2:\\;A_1B_2=A_2B_1\\;(\\text{再验不重合})', 'l_1\\perp l_2:\\;A_1A_2+B_1B_2=0'],
    solvingMethods: [
      {
        title: '含参直线过定点法',
        trigger: '直线方程含参数 $m$（如 $mx-y+2m+1=0$），求恒过的定点',
        steps: [
          '把含 $m$ 项合并在一起：$m(x+2)+(-y+1)=0$',
          '令括号内外同时为 $0$ 解方程组，直接得定点 $(-2,1)$',
        ],
      },
      {
        title: '点关于直线对称“垂直平分”两式法',
        trigger: '求点 $P(x_0,y_0)$ 关于直线 $l$ 的对称点 $P\'(x,y)$，或将军饮马折线最短',
        steps: [
          '列式一（垂直）：$k_{PP\'}\\cdot k_l=-1$',
          '列式二（平分）：中点 $\\left(\\frac{x+x_0}{2},\\frac{y+y_0}{2}\\right)$ 代入直线 $l$ 方程，联立解出 $P\'$',
        ],
      },
    ],
    pitfalls: '只算 $A_1B_2=A_2B_1$ 忘记代回排除两直线重合；用 $k_1k_2=-1$ 漏掉一横一竖垂直。',
  },
  {
    id: 'kp_line_dist',
    name: '点线距离与平行线距离',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第1章 直线与方程',
    logicTrack: '解析几何主线',
    logicOrder: 3,
    prereqIds: ['kp_line_pos'],
    concepts: '两点距离、点到直线距离以及两条平行直线间的距离公式。',
    formulas: ['d=\\dfrac{|Ax_0+By_0+C|}{\\sqrt{A^2+B^2}}', 'd_{\\parallel}=\\dfrac{|C_1-C_2|}{\\sqrt{A^2+B^2}}'],
    solvingMethods: [
      {
        title: '平行线同系数化简法',
        trigger: '求两平行线如 $x+2y-1=0$ 与 $2x+4y+3=0$ 的距离',
        steps: [
          '先把两方程中 $x, y$ 系数化为**完全相同**（第一条乘 2 得 $2x+4y-2=0$）',
          '再套公式 $\\frac{|C_1-C_2|}{\\sqrt{A^2+B^2}}$，算完检查分母系数与分子对应',
        ],
      },
      {
        title: '距离公式求过定点直线最值',
        trigger: '直线过定点 $Q$，求另一点 $P$ 到该直线的最大距离',
        steps: [
          '几何本质：当直线垂直于线段 $PQ$ 时距离最大',
          '最大距离就是 $|PQ|$ 本身，无需设斜率求导',
        ],
      },
    ],
    pitfalls: '直接把未统一系数的两条平行线常数项相减；忘记距离公式分子要加绝对值。',
  },

  // 第2章 圆与方程
  {
    id: 'kp_circle_eq',
    name: '圆的方程与点圆位置',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第2章 圆与方程',
    logicTrack: '解析几何主线',
    logicOrder: 4,
    prereqIds: ['kp_line_dist'],
    concepts: '圆的标准方程、一般方程成立条件及圆心半径公式。',
    formulas: ['(x-a)^2+(y-b)^2=r^2', 'x^2+y^2+Dx+Ey+F=0\\;\\;(D^2+E^2-4F>0)'],
    solvingMethods: [
      {
        title: '几何圆心定位法',
        trigger: '已知圆过两点且圆心在某直线上，或与坐标轴相切，求圆方程',
        steps: [
          '圆心必在两已知点连线的垂直平分线上，联立所在直线秒出圆心 $(a,b)$',
          '圆心到任一已知点（或切线）距离即半径 $r$',
        ],
      },
      {
        title: '阿波罗尼斯圆辨识法',
        trigger: '动点 $P$ 满足 $|PA|=\\lambda |PB|$（$\\lambda>0, \\lambda\\neq 1$）',
        steps: [
          '平方化简即得标准圆方程（阿氏圆），立刻转化为圆上动点问题处理',
        ],
      },
    ],
    pitfalls: '一般方程忘记验证 $D^2+E^2-4F>0$ 导致求出虚圆；把圆心坐标符号写反。',
  },
  {
    id: 'kp_circle_line',
    name: '直线与圆相切、弦长与最值',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第2章 圆与方程',
    logicTrack: '解析几何主线',
    logicOrder: 5,
    prereqIds: ['kp_circle_eq'],
    concepts: '几何法判定直线与圆位置关系、垂径定理弦长公式、切线长与圆上点最值。',
    formulas: ['|AB|=2\\sqrt{r^2-d^2}', '\\text{切线长 }|PT|=\\sqrt{|PC|^2-r^2}'],
    solvingMethods: [
      {
        title: '“几何法优先”垂径定理三部曲',
        trigger: '涉及直线与圆相交弦长、相切或切线长',
        steps: [
          '一律先找圆心 $C$ 和半径 $r$，算圆心到直线距离 $d$（绝不优先联立韦达！）',
          '相切 $\\iff d=r$；弦长用直角三角形 $|AB|=2\\sqrt{r^2-d^2}$；切线长用勾股 $|PT|=\\sqrt{|PC|^2-r^2}$',
        ],
      },
      {
        title: '过圆外一点切线“防漏竖线”法',
        trigger: '已知圆外一点 $P(x_0,y_0)$ 求切线方程',
        steps: [
          '设点斜式 $y-y_0=k(x-x_0)$，利用 $d=r$ 解出 $k$',
          '若只解出**一个** $k$ 值，必然存在另一条竖直切线 $x=x_0$，务必补写！',
        ],
      },
    ],
    pitfalls: '过圆外一点求切线只写一条（漏掉竖直切线）；弦长公式漏乘前面的 $2$。',
  },
  {
    id: 'kp_circle_circle',
    name: '圆与圆位置关系与公共弦',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第2章 圆与方程',
    logicTrack: '解析几何主线',
    logicOrder: 6,
    prereqIds: ['kp_circle_line'],
    concepts: '两圆五种位置关系（外离、外切、相交、内切、内含）与公共弦方程求解。',
    formulas: ['|r_1-r_2|<|C_1C_2|<r_1+r_2\\iff\\text{相交}', 'C_1-C_2=0\\Rightarrow\\text{公共弦所在直线}'],
    solvingMethods: [
      {
        title: '“圆心距 vs 半径和差”判定法',
        trigger: '判断两圆位置关系或公切线条数',
        steps: [
          '算出圆心距 $d=|C_1C_2|$，与 $r_1+r_2$ 和 $|r_1-r_2|$ 比较',
          '对应公切线条数：外离 4、外切 3、相交 2、内切 1、内含 0',
        ],
      },
      {
        title: '两圆相减求公共弦法',
        trigger: '两圆相交，求公共弦所在直线方程及弦长',
        steps: [
          '先把两圆一般方程的 $x^2, y^2$ 系数都化为 $1$，直接相减即得公共弦直线',
          '再任选一个圆用垂径定理 $|AB|=2\\sqrt{r^2-d^2}$ 算公共弦长',
        ],
      },
    ],
    pitfalls: '忽略相切包含“外切”与“内切”两种情形；两圆不相交时相减得的直线并非公共弦。',
  },

  // 第3章 圆锥曲线与方程
  {
    id: 'kp_conic_ellipse',
    name: '椭圆定义、方程与焦点三角形',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第3章 圆锥曲线与方程',
    logicTrack: '解析几何主线',
    logicOrder: 7,
    prereqIds: ['kp_circle_circle'],
    concepts: '椭圆定义、标准方程、基本关系 $a^2=b^2+c^2$、离心率及焦点三角形面积公式。',
    formulas: ['\\dfrac{x^2}{a^2}+\\dfrac{y^2}{b^2}=1\\;(a>b>0),\\; a^2=b^2+c^2', '|PF_1|+|PF_2|=2a,\\quad S_{\\triangle PF_1F_2}=b^2\\tan\\dfrac{\\theta}{2}'],
    solvingMethods: [
      {
        title: '“见双焦点优先用定义”法',
        trigger: '出现 $|PF_1|, |PF_2|$、周长或顶角 $\\theta=\\angle F_1PF_2$',
        steps: [
          '先写定义 $|PF_1|+|PF_2|=2a$，与余弦定理联立解出 $|PF_1||PF_2|$',
          '求面积直接套二级结论 $S=b^2\\tan\\frac{\\theta}{2}$，或求离心率由 $2c\\le 2a$ 与 $\\theta$ 最大（短轴端点）定范围',
        ],
      },
      {
        title: '椭圆方程防漏焦点轴向',
        trigger: '题目未指明焦点在 $x$ 轴还是 $y$ 轴',
        steps: [
          '优先设统一一般形式 $mx^2+ny^2=1$（$m>0,n>0,m\\neq n$），避免分类讨论漏解',
        ],
      },
    ],
    pitfalls: '混淆椭圆 $a^2=b^2+c^2$ 与双曲线 $c^2=a^2+b^2$；把焦点在 $y$ 轴情况漏掉。',
  },
  {
    id: 'kp_conic_hyper',
    name: '双曲线方程、渐近线与离心率',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第3章 圆锥曲线与方程',
    logicTrack: '解析几何主线',
    logicOrder: 8,
    prereqIds: ['kp_conic_ellipse'],
    concepts: '双曲线定义（绝对值、单支区分）、标准方程、渐近线方程与离心率范围 $(1,+\\infty)$。',
    formulas: ['\\dfrac{x^2}{a^2}-\\dfrac{y^2}{b^2}=1,\\;c^2=a^2+b^2,\\;e=\\sqrt{1+\\dfrac{b^2}{a^2}}>1', '\\text{焦点到渐近线距离}=b'],
    solvingMethods: [
      {
        title: '“令右端为 0”秒写渐近线法',
        trigger: '已知双曲线方程求渐近线，或已知渐近线设双曲线',
        steps: [
          '把方程右侧的 $1$ 改成 $0$ 因式分解，无论焦点在 $x$ 轴还是 $y$ 轴都不会写反',
          '反设双曲线直接设 $\\frac{x^2}{a^2}-\\frac{y^2}{b^2}=\\lambda$（$\\lambda\\neq 0$），免分焦点轴向',
        ],
      },
      {
        title: '渐近线特征直角三角形法',
        trigger: '涉及焦点到渐近线距离、垂足或离心率范围',
        steps: [
          '牢记焦点 $F$ 到渐近线垂足 $H$ 构成的 $\\text{Rt}\\triangle OFH$ 三边恰好是 $a, b, c$',
          '若直线与双曲线同一支相交两个点，必满足斜率绝对值大于渐近线斜率（或小于，按焦点轴）',
        ],
      },
    ],
    pitfalls: '双曲线定义漏加绝对值；误把 $y$ 轴焦点双曲线渐近线写成 $y=\\pm\\frac{b}{a}x$。',
  },
  {
    id: 'kp_conic_para',
    name: '抛物线定义、准线与焦点弦',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第3章 圆锥曲线与方程',
    logicTrack: '解析几何主线',
    logicOrder: 9,
    prereqIds: ['kp_conic_ellipse'],
    concepts: '抛物线“到焦点等于到准线”定义、焦半径与高频焦点弦二级结论。',
    formulas: ['y^2=2px\\;(p>0),\\;F\\left(\\dfrac{p}{2},0\\right),\\;x=-\\dfrac{p}{2}', '|AB|=x_1+x_2+p=\\dfrac{2p}{\\sin^2\\theta},\\;\\dfrac{1}{|AF|}+\\dfrac{1}{|BF|}=\\dfrac{2}{p}'],
    solvingMethods: [
      {
        title: '“焦准互化”折线拉直法',
        trigger: '求 $|PF|+|PA|$ 最小值（$F$ 焦点，$A$ 抛物线内定点）',
        steps: [
          '立刻把 $|PF|$ 换成点 $P$ 到准线的距离 $d$',
          '过定点 $A$ 直接向准线作垂线，垂线段长度即为最小值',
        ],
      },
      {
        title: '焦点弦二级结论秒杀法',
        trigger: '过焦点直线交抛物线于 $A,B$，涉及 $|AF|, |BF|$ 比例、面积或弦长',
        steps: [
          '联立 $x=my+\\frac{p}{2}$ 直接记住 $y_1y_2=-p^2$、$x_1x_2=\\frac{p^2}{4}$',
          '倾斜角为 $\\theta$ 时弦长 $|AB|=\\frac{2p}{\\sin^2\\theta}$，且 $|AF|=\\frac{p}{1-\\cos\\theta},|BF|=\\frac{p}{1+\\cos\\theta}$',
        ],
      },
    ],
    pitfalls: '把 $y^2=4x$ 里的 $p$ 误看成 $4$（正确 $p=2$，焦点 $(1,0)$）；忘记先化标准形再读 $p$。',
  },
  {
    id: 'kp_conic_chord',
    name: '圆锥曲线联立、韦达与弦长',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第3章 圆锥曲线与方程',
    logicTrack: '解析几何主线',
    logicOrder: 10,
    prereqIds: ['kp_conic_ellipse', 'kp_conic_hyper', 'kp_conic_para', 'kp_ineq_quad'],
    concepts: '解析几何解答题核心基本功：设而不求、联立消元、判别式检验与韦达定理整体代入。',
    formulas: ['|AB|=\\sqrt{1+k^2}\\sqrt{(x_1+x_2)^2-4x_1x_2}=\\sqrt{1+m^2}\\sqrt{(y_1+y_2)^2-4y_1y_2}'],
    solvingMethods: [
      {
        title: '“设而不求”标准五步流水线',
        trigger: '直线交圆锥曲线于 $A,B$ 两点，求弦长、向量数量积或参数',
        steps: [
          '1. 合理设线（过 $x$ 轴点首选 $x=my+t$，防漏竖线）',
          '2. 联立消元得关于 $y$ 的一元二次方程（**确认二次项系数 $\\neq 0$**）',
          '3. 先写判别式 $\\Delta>0$ 留作最终范围检验',
          '4. 写出韦达定理 $y_1+y_2$ 与 $y_1y_2$',
          '5. 把目标式全部变形为和积形式整体代入',
        ],
      },
      {
        title: '双曲线消元系数防零法',
        trigger: '直线与双曲线联立求交点个数',
        steps: [
          '先单独检查二次项系数为 $0$ 的情况（直线平行渐近线，恰有 1 个交点！）',
          '二次项系数非零时再看 $\\Delta$',
        ],
      },
    ],
    pitfalls: '算完不验 $\\Delta>0$；设 $y=kx+b$ 漏掉斜率不存在；符号计算出错不代特殊点验算。',
  },
  {
    id: 'kp_conic_mid',
    name: '中点弦与点差法专题',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第3章 圆锥曲线与方程',
    logicTrack: '解析几何主线',
    logicOrder: 11,
    prereqIds: ['kp_conic_chord'],
    concepts: '已知弦中点求弦斜率、对称问题或证明斜率乘积定值的经典点差法（第三定义）。',
    formulas: ['\\text{椭圆: }k_{AB}\\cdot k_{OM}=-\\dfrac{b^2}{a^2}', '\\text{双曲线: }k_{AB}\\cdot k_{OM}=\\dfrac{b^2}{a^2}'],
    solvingMethods: [
      {
        title: '点差法三步秒算斜率',
        trigger: '题干明确给出弦 $AB$ 的中点坐标 $M(x_0,y_0)$',
        steps: [
          '设 $A(x_1,y_1), B(x_2,y_2)$ 分别代入曲线方程',
          '两式相减并用平方差展开，提公因式 $(x_1-x_2)$ 与 $(y_1-y_2)$',
          '代入 $x_1+x_2=2x_0, y_1+y_2=2y_0$ 瞬间求出 $k_{AB}$',
        ],
      },
      {
        title: '中点在曲线内验真法（防双曲线陷阱！）',
        trigger: '用点差法求得直线方程后',
        steps: [
          '务必把求出的直线代回曲线方程验证 $\\Delta>0$',
          '椭圆内任意点必存在中点弦；双曲线内部存在大量“假中点”无对应弦',
        ],
      },
    ],
    pitfalls: '双曲线中点弦算完斜率不验 $\\Delta>0$，直接把不存在的直线当答案。',
  },
  {
    id: 'kp_conic_area',
    name: '圆锥曲线面积与最值范围',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第3章 圆锥曲线与方程',
    logicTrack: '解析几何主线',
    logicOrder: 12,
    prereqIds: ['kp_conic_chord', 'kp_ineq_basic'],
    concepts: '解析几何高频大题：将三角形/四边形面积转化为含参数 $m$ 或 $k$ 的函数求最值。',
    formulas: ['S_{\\triangle PAB}=\\dfrac{1}{2}|PQ|\\cdot|y_1-y_2|\\;(\\text{水平切分})', 'S_{\\triangle OAB}=\\dfrac{1}{2}|x_1y_2-x_2y_1|'],
    solvingMethods: [
      {
        title: '“铅垂/水平切分”降维面积法',
        trigger: '求 $\\triangle PAB$ 或 $\\triangle OAB$ 面积，且直线过坐标轴某定点 $Q(t,0)$',
        steps: [
          '直接用 $S=\\frac{1}{2}|OQ|\\cdot|y_1-y_2|$（比“弦长 × 点线距”省一半计算量！）',
          '把 $|y_1-y_2|=\\frac{\\sqrt{\\Delta}}{|A|}$ 用韦达定理表达成关于 $m$ 的函数',
        ],
      },
      {
        title: '换元均值求最值法',
        trigger: '面积表达式整理出 $\\frac{\\sqrt{t+c}}{t+d}$ 结构',
        steps: [
          '设根号内整体 $u=\\sqrt{t+c}$（标出由 $\\Delta>0$ 带来的 $u$ 下界）',
          '化成 $\\frac{u}{u^2+e}=\\frac{1}{u+\\frac{e}{u}}$，用基本不等式或对勾函数求最值',
        ],
      },
    ],
    pitfalls: '忘记写 $\\Delta>0$ 提供的参数范围，导致取等点不合法。',
  },
  {
    id: 'kp_conic_fixed',
    name: '圆锥曲线定点、定值与定直线',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第3章 圆锥曲线与方程',
    logicTrack: '解析几何主线',
    logicOrder: 13,
    prereqIds: ['kp_conic_area'],
    concepts: '解析几何压轴题型：证明动直线过定点、动量（斜率和/积/距离）为定值。',
    formulas: ['k_1+k_2=\\lambda\\;(\\text{或 }k_1k_2=\\lambda)'],
    solvingMethods: [
      {
        title: '特殊位置猜想 + 一般化验算法',
        trigger: '题目问“直线 $MN$ 是否过定点”或“是否为定值”',
        steps: [
          '在草稿纸上选最简单的对称位置（如水平/竖直/斜率为 $1$）快速猜出定点坐标或定值',
          '一般化设线联立后，直接朝着猜出的目标代数式化简，分子分母必然自动约分',
        ],
      },
      {
        title: '平移齐次化妙解斜率和/积',
        trigger: '涉及过曲线上定点 $P(x_0,y_0)$ 两条弦斜率之和 $k_{PA}+k_{PB}$ 或之积定值',
        steps: [
          '平移坐标系把 $P$ 移到新原点 $(0,0)$，新曲线方程常数项自动为 $0$',
          '设新直线 $mx+ny=1$ 乘进一次项实现二次齐次化，同除 $x^2$ 得关于 $k=\\frac{y}{x}$ 的一元二次方程，韦达定理一行出答案',
        ],
      },
    ],
    pitfalls: '忽略不对称韦达定理中 $y_1y_2$ 与 $y_1+y_2$ 的比例消元技巧导致计算卡死。',
  },

  // 第4章 数列
  {
    id: 'kp_seq_concept',
    name: '数列通项与由 $S_n$ 求 $a_n$',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第4章 数列',
    logicTrack: '数列与复数主线',
    logicOrder: 3,
    prereqIds: ['kp_func_domain'],
    concepts: '数列的通项公式、单调性（离散函数）以及前 $n$ 项和 $S_n$ 与 $a_n$ 的互化。',
    formulas: ['a_n=\\begin{cases} S_1 & (n=1) \\\\ S_n-S_{n-1} & (n\\ge 2) \\end{cases}'],
    solvingMethods: [
      {
        title: '“作差退位 + 首项验并”法',
        trigger: '已知 $S_n=f(n)$ 或同时含 $S_n$ 与 $a_n$ 的混合递推式',
        steps: [
          '另写一行将 $n$ 换为 $n-1$（标明 $n\\ge 2$），两式相减消去 $S_n$',
          '求出 $n\\ge 2$ 的 $a_n$ 后，务必算 $a_1=S_1$ 代回检验能否合并，不能合并必须写分段通项',
        ],
      },
      {
        title: '作差/作商求数列最大项',
        trigger: '求数列 $\\{a_n\\}$ 的最大项或最小项',
        steps: [
          '列出不等式组 $a_n\\ge a_{n-1}$ 且 $a_n\\ge a_{n+1}$ 解出 $n$ 的夹逼范围',
          '取落在区间内的整数 $n$（若有两个相等最大项都要写出）',
        ],
      },
    ],
    pitfalls: '忘记检验 $n=1$ 的 $S_1$ 是否满足通项公式，直接合并写成一条公式。',
  },
  {
    id: 'kp_seq_recur',
    name: '构造通项：累加、累乘与待定系数',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第4章 数列',
    logicTrack: '数列与复数主线',
    logicOrder: 4,
    prereqIds: ['kp_seq_concept'],
    concepts: '常见非等差等比递推式化归为等差/等比数列的四大构造套路。',
    formulas: ['a_{n+1}=pa_n+q\\Rightarrow a_{n+1}+\\lambda=p(a_n+\\lambda)', 'a_{n+1}-a_n=f(n),\\quad \\dfrac{a_{n+1}}{a_n}=g(n)'],
    solvingMethods: [
      {
        title: '按递推长相“对号入座”法',
        trigger: '给出递推关系要求先求通项公式 $a_n$',
        steps: [
          '$a_{n+1}-a_n=f(n)$ → 累加法；$\\frac{a_{n+1}}{a_n}=g(n)$ → 累乘法',
          '$a_{n+1}=pa_n+q$ → 待定系数构造等比 $a_{n+1}+\\frac{q}{p-1}=p(a_n+\\frac{q}{p-1})$',
          '$a_{n+1}=pa_n+q\\cdot r^n$ → 两边同除 $r^{n+1}$ 化为上一型',
          '分式递推 $a_{n+1}=\\frac{Aa_n}{Ba_n+C}$ → 两边取倒数化为线性递推',
        ],
      },
    ],
    pitfalls: '累加/累乘写错项数（从 $a_1$ 到 $a_n$ 共加/乘 $n-1$ 个式子）。',
  },
  {
    id: 'kp_seq_ap',
    name: '等差数列性质与 $S_n$ 最值',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第4章 数列',
    logicTrack: '数列与复数主线',
    logicOrder: 5,
    prereqIds: ['kp_seq_recur'],
    concepts: '等差数列通项、前 $n$ 项和、下标和性质、片段和性质与 $S_n$ 最值。',
    formulas: ['a_n=a_1+(n-1)d,\\quad S_n=\\dfrac{n(a_1+a_n)}{2}=na_1+\\dfrac{n(n-1)}{2}d', 'm+n=p+q\\Rightarrow a_m+a_n=a_p+a_q'],
    solvingMethods: [
      {
        title: '变号项法求 $S_n$ 最值',
        trigger: '等差数列首项正公差负（或相反），求 $S_n$ 最大/最小值及对应 $n$',
        steps: [
          '直接解 $a_n\\ge 0$ 且 $a_{n+1}\\le 0$ 锁定最后一项非负的项号 $n$',
          '若恰好某项 $a_k=0$，则 $S_k=S_{k-1}$ 同时取到最值',
        ],
      },
      {
        title: '奇数项和比例结论',
        trigger: '给出两个等差数列前 $n$ 项和之比 $\\frac{S_n}{T_n}$，求 $\\frac{a_k}{b_k}$',
        steps: [
          '记住黄金公式：$\\frac{a_k}{b_k}=\\frac{S_{2k-1}}{T_{2k-1}}$，直接把 $n$ 换成 $2k-1$ 代入秒算',
        ],
      },
    ],
    pitfalls: '忘记 $n$ 只能取正整数；误把 $S_n$ 最值点当成 $a_n$ 为 0 的无整数解小数。',
  },
  {
    id: 'kp_seq_gp',
    name: '等比数列性质与公比讨论',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第4章 数列',
    logicTrack: '数列与复数主线',
    logicOrder: 6,
    prereqIds: ['kp_seq_recur', 'kp_exp_rules'],
    concepts: '等比数列定义、通项、前 $n$ 项和公式（必分 $q=1$ 与 $q\\neq 1$）、等比中项与下标和性质。',
    formulas: ['a_n=a_1q^{n-1},\\quad S_n=\\begin{cases} na_1 & (q=1) \\\\ \\dfrac{a_1(1-q^n)}{1-q} & (q\\neq 1) \\end{cases}'],
    solvingMethods: [
      {
        title: '求和“先验 $q=1$”保险法',
        trigger: '等比数列求和且公比 $q$ 含参数或未知',
        steps: [
          '第一行先写“当 $q=1$ 时，$S_n=na_1$”检验是否符合题意',
          '第二行再写“当 $q\\neq 1$ 时，套分式求和公式”',
        ],
      },
      {
        title: '片段和比例法',
        trigger: '已知 $S_k, S_{2k}$ 求 $S_{3k}$（或判断公比 $q$ 符号）',
        steps: [
          '利用 $S_k, S_{2k}-S_k, S_{3k}-S_{2k}$ 成等比（$q=-1$ 且 $k$ 偶除外）直接列方程',
        ],
      },
    ],
    pitfalls: '等比中项 $G^2=ab$ 漏掉负根；直接套求和分式漏讨论 $q=1$。',
  },
  {
    id: 'kp_seq_split',
    name: '分组求和与裂项相消',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第4章 数列',
    logicTrack: '数列与复数主线',
    logicOrder: 7,
    prereqIds: ['kp_seq_ap', 'kp_seq_gp'],
    concepts: '将复合通项拆成熟悉数列分别求和，以及分式/根式通项的裂项相消求和法。',
    formulas: ['\\dfrac{1}{n(n+k)}=\\dfrac{1}{k}\\left(\\dfrac{1}{n}-\\dfrac{1}{n+k}\\right)', '\\dfrac{1}{\\sqrt{n+1}+\\sqrt{n}}=\\sqrt{n+1}-\\sqrt{n}'],
    solvingMethods: [
      {
        title: '裂项相消“系数核对 + 首尾配对”法',
        trigger: '通项为分式乘积、根式分母或含 $(-1)^n$ 的特殊分式',
        steps: [
          '拆完后**立刻通分验算**，补齐前端系数 $\\frac{1}{k}$',
          '展开前 3 项与后 2 项，划掉相反项，看清**前面留几项、后面就必定对称留几项**',
        ],
      },
      {
        title: '绝对值/奇偶分组求和法',
        trigger: '通项含 $(-1)^n$ 或 $a_n$ 分奇偶不同公式',
        steps: [
          '奇偶项单独配对合并，或先算 $T_{2m}$ 再由 $T_{2m-1}=T_{2m}-b_{2m}$ 统一写出',
        ],
      },
    ],
    pitfalls: '跨步裂项（如 $\\frac{1}{n(n+2)}$）前面漏乘 $\\frac{1}{2}$ 或结尾漏留倒数第二项。',
  },
  {
    id: 'kp_seq_sum',
    name: '错位相减、并项与数学归纳法',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第4章 数列',
    logicTrack: '数列与复数主线',
    logicOrder: 8,
    prereqIds: ['kp_seq_split'],
    concepts: '“等差 × 等比”错位相减求和、并项求和及数学归纳法证明思路。',
    formulas: ['(1-q)S_n=\\text{首项}+\\text{等比和}-\\text{尾项}'],
    solvingMethods: [
      {
        title: '错位相减“代入 $n=1,2$ 验算”铁律',
        trigger: '通项形如 $(an+b)\\cdot q^n$ 求前 $n$ 项和 $S_n$',
        steps: [
          '写 $S_n$ 与 $qS_n$ 错位对齐相减，中间 $(n-1)$ 项单独用等比求和',
          '两边同除 $(1-q)$ 化为 $(An+B)q^n-B$ 最简形式',
          '务必把 $n=1$（验 $S_1=b_1$）和 $n=2$（验 $S_2=b_1+b_2$）代回公式，确保计算零失误',
        ],
      },
      {
        title: '数学归纳法两步模板',
        trigger: '涉及与正整数 $n$ 有关的猜想证明题',
        steps: [
          '第一步验证起始值 $n=n_0$ 成立；第二步假设 $n=k$ 成立，利用归纳假设把 $n=k+1$ 凑成目标式',
        ],
      },
    ],
    pitfalls: '错位相减最后一项漏变负号；中间等比数列项数错写成 $n$ 项（实际常为 $n-1$ 项）。',
  },

  // 第5章 导数及其应用
  {
    id: 'kp_deriv_calc',
    name: '基本求导与复合函数求导',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第5章 导数及其应用',
    logicTrack: '函数与导数主线',
    logicOrder: 14,
    prereqIds: ['kp_func_zero_param', 'kp_trig_aux'],
    concepts: '基本初等函数导数公式、四则运算法则与复合函数链式求导法则。',
    formulas: ['(e^x)′=e^x,\\;(\\ln x)′=\\dfrac{1}{x},\\;(\\sin x)′=\\cos x,\\;(\\cos x)′=-\\sin x', '(fg)′=f′g+fg′,\\;\\left(\\dfrac{f}{g}\\right)′=\\dfrac{f′g-fg′}{g^2}'],
    solvingMethods: [
      {
        title: '“先化简再求导”减负法',
        trigger: '待求导函数包含复杂分式、对数乘积或根式',
        steps: [
          '如 $\\ln(x^2 e^x)$ 先拆成 $2\\ln x+x$ 再求导，计算量锐减',
          '复合函数严格遵守“由外到内逐层乘内层导数”',
        ],
      },
      {
        title: '抽象导数赋值法',
        trigger: '解析式里出现常数 $f\'(1)$ 或 $f\'(0)$',
        steps: [
          '把 $f\'(1)$ 当普通实数先对整式求导，再令 $x=1$ 解出 $f\'(1)$ 数值',
        ],
      },
    ],
    pitfalls: '复合求导漏乘内层导数（如 $(e^{-2x})\'$ 漏掉 $-2$）；商求导分子减号顺序写反。',
  },
  {
    id: 'kp_deriv_tangent',
    name: '切线方程与公切线问题',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第5章 导数及其应用',
    logicTrack: '函数与导数主线',
    logicOrder: 15,
    prereqIds: ['kp_deriv_calc'],
    concepts: '导数的几何意义（切点处切线斜率），区分“在点处”与“过点”，以及两曲线公切线。',
    formulas: ['y-f(x_0)=f′(x_0)(x-x_0)', '\\text{公切线: } f′(x_1)=g′(x_2)=\\dfrac{f(x_1)-g(x_2)}{x_1-x_2}'],
    solvingMethods: [
      {
        title: '“遇切线先设切点”铁律',
        trigger: '题目说“过点 $P(a,b)$ 作曲线切线”（注意不是“在点 $P$ 处”！）',
        steps: [
          '先设切点 $(x_0, f(x_0))$，写出切线方程 $y-f(x_0)=f\'(x_0)(x-x_0)$',
          '把点 $P(a,b)$ 代入得关于 $x_0$ 的方程；**切线条数等于 $x_0$ 不同实根个数**',
        ],
      },
      {
        title: '双切点斜率连等法（公切线）',
        trigger: '求两条不同曲线 $f(x)$ 与 $g(x)$ 的公切线或参数',
        steps: [
          '分别设两个切点 $x_1, x_2$（切点通常不同！）',
          '利用“斜率相等”与“两切点连线斜率等于切线斜率”列方程组消元',
        ],
      },
    ],
    pitfalls: '混淆“在点 $P$ 处的切线”与“过点 $P$ 的切线”；公切线误以为两曲线切点是同一点。',
  },
  {
    id: 'kp_deriv_mono',
    name: '导数单调性与含参分类讨论',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第5章 导数及其应用',
    logicTrack: '函数与导数主线',
    logicOrder: 16,
    prereqIds: ['kp_deriv_tangent', 'kp_func_mono', 'kp_ineq_quad'],
    concepts: '导数大题第(1)问绝对核心：利用 $f\'(x)$ 正负研究原函数单调性及含参有序分类讨论。',
    formulas: ['f′(x)>0\\Rightarrow f(x)\\text{ 增};\\quad f′(x)<0\\Rightarrow f(x)\\text{ 减}'],
    solvingMethods: [
      {
        title: '含参导数“五关”分类讨论法',
        trigger: '已知函数 $f(x)$ 含参数 $a$，讨论其单调性',
        steps: [
          '第 1 关：写定义域（如 $(0,+\\infty)$）并求导通分，**只盯分子正负**',
          '第 2 关：讨论分子最高次系数是否为 $0$（以及判别式 $\\Delta$ 是否恒 $\\ge 0$ 或恒 $\\le 0$）',
          '第 3 关：若有根，比根是否落在定义域内（如 $x_0\\le 0$ 则舍去无变号）',
          '第 4 关：若有两个根都在定义域内，比较两根大小（$x_1<x_2$、$x_1=x_2$、$x_1>x_2$）',
          '第 5 关：总结并写清各参数范围对应的单调区间',
        ],
      },
    ],
    pitfalls: '讨论漏掉定义域边界点；写单调区间时忘记先声明定义域 $x>0$。',
  },
  {
    id: 'kp_deriv_ext',
    name: '极值、最值与极值点个数',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第5章 导数及其应用',
    logicTrack: '函数与导数主线',
    logicOrder: 17,
    prereqIds: ['kp_deriv_mono'],
    concepts: '极值点存在充要条件（导数变号零点）、闭区间最值比较以及极值点个数转二次方程根分布。',
    formulas: ['x_0\\text{ 为极值点}\\iff f′(x_0)=0\\text{ 且左右两侧 }f′(x)\\text{ 异号}'],
    solvingMethods: [
      {
        title: '“已知极值点必回代验号”法',
        trigger: '已知 $x=x_0$ 是函数的极值点，求参数 $a$',
        steps: [
          '先由必要条件 $f\'(x_0)=0$ 解出候选参数 $a$',
          '把每个候选 $a$ **代回 $f\'(x)$ 列表验号**，剔除两侧不变号的伪极值点',
        ],
      },
      {
        title: '双极值点韦达转化法',
        trigger: '函数有两个极值点 $x_1, x_2$，求参数范围或证明关于 $f(x_1)+f(x_2)$ 的不等式',
        steps: [
          '等价于 $f\'(x)=0$ 在定义域内有两个**不等变号实根**（列 $\\Delta>0$、两根之和/积 $>0$）',
          '消参降次后利用韦达定理把双变量化成单变量函数求范围',
        ],
      },
    ],
    pitfalls: '直接把 $f\'(x_0)=0$ 当极值点不验两侧变号（常见丢分陷阱！）。',
  },
  {
    id: 'kp_deriv_ineq',
    name: '恒成立、参变分离与端点效应',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第5章 导数及其应用',
    logicTrack: '函数与导数主线',
    logicOrder: 18,
    prereqIds: ['kp_deriv_ext'],
    concepts: '导数大题第(2)问最核心方法：参变分离、端点效应必要探路与直接求最值。',
    formulas: ['f(x)\\ge a\\;\\forall x\\in D \\iff f(x)_{\\min}\\ge a'],
    solvingMethods: [
      {
        title: '参变分离首选法',
        trigger: '参数 $a$ 只出现在一次项中且能轻松除到一边',
        steps: [
          '分离出 $a\\le g(x)$（除式含 $x$ 务必保证严格正或负，若可变号需分段）',
          '对 $g(x)$ 求导找最小值即得 $a$ 的精确范围',
        ],
      },
      {
        title: '端点效应“先必要后充分”法',
        trigger: '参变分离出现 $\\frac{0}{0}$ 型（如 $x=0$ 处 $f(0)=0$ 且 $f(x)\\ge 0$ 在 $x\\ge 0$ 恒成立）',
        steps: [
          '先试探必要性：令一阶导 $f\'(0)\\ge 0$（若 $f\'(0)=0$ 再试二阶导 $f\'\'(0)\\ge 0$）快速锁死候选范围',
          '再分“候选范围内”直接证充分性（恒成立），与“超出范围”举反例或找右侧负值证不成立',
        ],
      },
    ],
    pitfalls: '参变分离除以含 $x$ 因式时忘记讨论该因式正负或是否为 $0$。',
  },
  {
    id: 'kp_deriv_zero',
    name: '导数零点问题与隐零点估算',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第5章 导数及其应用',
    logicTrack: '函数与导数主线',
    logicOrder: 19,
    prereqIds: ['kp_deriv_ineq'],
    concepts: '处理导函数零点解不出来的“隐零点代换”技巧与函数零点个数讨论。',
    formulas: ['f′(x_0)=0\\Rightarrow e^{x_0}=g(x_0)\\text{（设而不求整体代换）}'],
    solvingMethods: [
      {
        title: '隐零点“设而不求、整体代换”法',
        trigger: '$f\'(x)=0$ 含 $e^x$ 与 $x$（或 $\\ln x$ 与 $x$）无法显式解出极值点',
        steps: [
          '证 $f\'(x)$ 单调且两端异号，存在唯一零点 $x_0\\in(a,b)$',
          '写出隐零点等式（如 $e^{x_0}=a-x_0$），直接**整体代入**原函数 $f(x_0)$ 消去超越函数 $e^{x_0}$ 或 $\\ln x_0$',
          '把 $f(x_0)$ 变成关于 $x_0$ 的简单代数函数，利用 $x_0\\in(a,b)$ 轻松定号或放缩',
        ],
      },
      {
        title: '零点找点放缩法',
        trigger: '需证明 $f(x)$ 在 $(0,+\\infty)$ 恰有 2 个零点且找区间端点',
        steps: [
          '常用万能试探点：$x=1, e, e^a, \\frac{1}{e^a}, a, 2a$',
          '配合基础放缩 $e^x>x$ 或 $e^x>\\frac{x^2}{2}$ 确保能轻松判断端点正负号',
        ],
      },
    ],
    pitfalls: '忘记说明隐零点所在区间 $(a,b)$ 的单调性与存在唯一性；找点时用极限语言替代严格不等式（高考要求用具体数值点）。',
  },
  {
    id: 'kp_deriv_iso',
    name: '切线放缩、指对同构与极值点偏移',
    grade: 2,
    book: '选择性必修第一册',
    chapter: '第5章 导数及其应用',
    logicTrack: '函数与导数主线',
    logicOrder: 20,
    prereqIds: ['kp_deriv_zero'],
    concepts: '导数压轴满分三板斧：切线放缩、指对同构变形与极值点偏移对称构造。',
    formulas: ['e^x\\ge x+1,\\qquad \\ln x\\le x-1\\;(x>0)', 'x e^x=\\ln t\\cdot t\\iff g(u)=u e^u'],
    solvingMethods: [
      {
        title: '指对同构“造母函数”法',
        trigger: '不等式同时混杂 $e^{x}$ 与 $\\ln x$（如 $e^{ax}-\\ln x\\ge b$）',
        steps: [
          '记住经典指对互化：$x=e^{\\ln x}$、$ax+\\ln x=\\ln(x e^{ax})$',
          '两边配成同一个母函数结构（最常用 $g(t)=t e^t$ 或 $g(t)=\\frac{t}{e^t}$ 或 $g(t)=t+\\ln t$）',
          '证母函数单调递增，直接脱去 $g$ 化为普通初等不等式',
        ],
      },
      {
        title: '极值点偏移对称构造法',
        trigger: '已知 $f(x_1)=f(x_2)$（$x_1<x_0<x_2$），证明 $x_1+x_2>2x_0$ 或 $x_1x_2>x_0^2$',
        steps: [
          '加型（$x_1+x_2>2x_0$）：构造函数 $F(x)=f(x)-f(2x_0-x)$',
          '乘型（$x_1x_2>x_0^2$）：构造函数 $G(x)=f(x)-f\\left(\\frac{x_0^2}{x}\\right)$',
          '证 $F\'(x)$ 符号锁定 $F(x_1)>0\\Rightarrow f(x_1)>f(2x_0-x_1)$，结合单调性一步得证',
        ],
      },
    ],
    pitfalls: '同构脱函数前忘记确认自变量均落在母函数的单调区间内。',
  },
];
