import type { KpSeed } from './math_sujiao_b1';

export const MATH_SUJIAO_B2_SEEDS: KpSeed[] = [
  // 第9章 平面向量
  {
    id: 'kp_vec_base',
    name: '平面向量线性运算与共线定理',
    grade: 1,
    book: '必修第二册',
    chapter: '第9章 平面向量',
    logicTrack: '平面空间向量与立体几何',
    logicOrder: 1,
    prereqIds: ['kp_trig_induce'],
    concepts: '向量加减、数乘运算、三角形/平行四边形法则以及三点共线核心定理。',
    formulas: ['\\overrightarrow{AB}+\\overrightarrow{BC}=\\overrightarrow{AC}', '\\overrightarrow{AD}=\\lambda\\overrightarrow{AB}+\\mu\\overrightarrow{AC},\\; B,C,D\\text{ 共线}\\iff \\lambda+\\mu=1'],
    solvingMethods: [
      {
        title: '“等和线”/三点共线系数和法',
        trigger: '已知 $\\overrightarrow{AP}=x\\overrightarrow{AB}+y\\overrightarrow{AC}$，求 $x+y$ 或交点分线段比',
        steps: [
          '把点 $P$ 写成过两条已知直线交点的向量表达',
          '分别利用两套三点共线条件列出系数和等于 $1$ 的方程组，秒解比例',
          '若求 $x+y$ 范围，平移直线 $BC$ 看点 $P$ 所在位置对应的等和线倍数',
        ],
      },
      {
        title: '基底分解法',
        trigger: '任意三角形中出现中线、三等分点、重心等线性关系',
        steps: [
          '选定两个不共线且长度、夹角已知的向量（如 $\\overrightarrow{AB},\\overrightarrow{AC}$）作基底',
          '将目标向量一路用三角形法则回溯改写为基底的线性组合',
        ],
      },
    ],
    pitfalls: '忘记零向量与任意向量共线；减法向量方向弄反（记住“终减起”）。',
  },
  {
    id: 'kp_vec_coord',
    name: '基本定理与建系坐标法',
    grade: 1,
    book: '必修第二册',
    chapter: '第9章 平面向量',
    logicTrack: '平面空间向量与立体几何',
    logicOrder: 2,
    prereqIds: ['kp_vec_base'],
    concepts: '平面向量基本定理、坐标表示以及平行/垂直的坐标判定公式。',
    formulas: ['\\vec{a}\\parallel\\vec{b}\\iff x_1y_2-x_2y_1=0', '\\vec{a}\\perp\\vec{b}\\iff x_1x_2+y_1y_2=0'],
    solvingMethods: [
      {
        title: '“遇规则图形先建系”坐标法',
        trigger: '矩形、正方形、直角三角形、等腰三角形、正六边形中出现向量求值或最值',
        steps: [
          '以直角顶点或对称中心为原点建立平面直角坐标系',
          '直接写出所有顶点及动点参数坐标，把几何难题变成纯代数运算',
        ],
      },
      {
        title: '坐标交叉相乘判共线',
        trigger: '已知含参向量坐标，求平行或垂直时的参数值',
        steps: [
          '平行用“交叉相乘相等”：$x_1y_2=x_2y_1$（避开分母为 0 讨论）',
          '垂直用“对应相乘相加为零”：$x_1x_2+y_1y_2=0$',
        ],
      },
    ],
    pitfalls: '把共线公式与垂直公式记混；写成 $\\frac{x_1}{x_2}=\\frac{y_1}{y_2}$ 漏掉分母为 0 的解。',
  },
  {
    id: 'kp_vec_dot',
    name: '平面向量数量积、夹角与模长',
    grade: 1,
    book: '必修第二册',
    chapter: '第9章 平面向量',
    logicTrack: '平面空间向量与立体几何',
    logicOrder: 3,
    prereqIds: ['kp_vec_coord'],
    concepts: '数量积定义、投影向量、夹角余弦公式与模长平方性质。',
    formulas: ['\\vec{a}\\cdot\\vec{b}=|\\vec{a}||\\vec{b}|\\cos\\theta=x_1x_2+y_1y_2', '|\\vec{a}+\\vec{b}|=\\sqrt{\\vec{a}^2+2\\vec{a}\\cdot\\vec{b}+\\vec{b}^2}'],
    solvingMethods: [
      {
        title: '求模长“先平方再开方”法',
        trigger: '已知 $|\\vec{a}|, |\\vec{b}|$ 及夹角，求 $|2\\vec{a}-\\vec{b}|$',
        steps: [
          '先计算 $|2\\vec{a}-\\vec{b}|^2=4|\\vec{a}|^2-4\\vec{a}\\cdot\\vec{b}+|\\vec{b}|^2$',
          '代入数量积算出数值后别忘记最后一步开平方',
        ],
      },
      {
        title: '投影几何意义秒算',
        trigger: '直角三角形、圆或等腰三角形中求 $\\overrightarrow{AB}\\cdot\\overrightarrow{AC}$',
        steps: [
          '利用 $\\overrightarrow{AB}\\cdot\\overrightarrow{AC}=|\\overrightarrow{AB}|\\times(\\overrightarrow{AC}\\text{ 在 }\\overrightarrow{AB}\\text{ 上的有向投影})$',
          '直接找垂足长度带正负号相乘，省去求夹角',
        ],
      },
    ],
    pitfalls: '夹角为锐角误等价于 $\\vec{a}\\cdot\\vec{b}>0$（必须排除同向共线 $\\theta=0$）。',
  },
  {
    id: 'kp_vec_polar',
    name: '极化恒等式与向量最值专题',
    grade: 1,
    book: '必修第二册',
    chapter: '第9章 平面向量',
    logicTrack: '平面空间向量与立体几何',
    logicOrder: 4,
    prereqIds: ['kp_vec_dot'],
    concepts: '解决动点数量积最值问题的三大杀器：极化恒等式、矩形大法与建系转二次函数。',
    formulas: ['\\overrightarrow{AB}\\cdot\\overrightarrow{AC}=|AM|^2-|BM|^2\\;(M\\text{ 为 }BC\\text{ 中点})'],
    solvingMethods: [
      {
        title: '极化恒等式消角法',
        trigger: '动点 $P$ 在圆/线段/边界上运动，求 $\\overrightarrow{PA}\\cdot\\overrightarrow{PB}$ 的最值（$A,B$ 定点）',
        steps: [
          '取两定点 $A,B$ 的中点 $M$，改写为 $\\overrightarrow{PA}\\cdot\\overrightarrow{PB}=|PM|^2-\\frac{1}{4}|AB|^2$',
          '问题瞬间变成动点 $P$ 到定点 $M$ 的距离最值（直接用点线距或圆心距$\\pm r$）',
        ],
      },
      {
        title: '投影切线极值法',
        trigger: '一个向量固定（如 $\\overrightarrow{AB}$），另一动点在多边形或圆上求 $\\overrightarrow{AB}\\cdot\\overrightarrow{AP}$',
        steps: [
          '垂直于固定向量 $\\overrightarrow{AB}$ 画平行线扫过可行域',
          '找到最靠前和最靠后的顶点或圆的切点代入投影长度计算',
        ],
      },
    ],
    pitfalls: '极化恒等式漏写减号或把 $\\frac{1}{4}|AB|^2$ 错写成 $\\frac{1}{2}|AB|^2$。',
  },

  // 第10章 三角恒等变换
  {
    id: 'kp_trig_id',
    name: '两角和差公式与变角技巧',
    grade: 1,
    book: '必修第二册',
    chapter: '第10章 三角恒等变换',
    logicTrack: '三角与解三角形',
    logicOrder: 6,
    prereqIds: ['kp_trig_induce'],
    concepts: '两角和与差的正弦、余弦、正切公式及常见变角凑角策略。',
    formulas: ['\\sin(\\alpha\\pm\\beta)=\\sin\\alpha\\cos\\beta\\pm\\cos\\alpha\\sin\\beta', '\\cos(\\alpha\\pm\\beta)=\\cos\\alpha\\cos\\beta\\mp\\sin\\alpha\\sin\\beta', '\\tan(\\alpha\\pm\\beta)=\\dfrac{\\tan\\alpha\\pm\\tan\\beta}{1\\mp\\tan\\alpha\\tan\\beta}'],
    solvingMethods: [
      {
        title: '“用已知角拼未知角”变角法',
        trigger: '给值求值题中出现两个看起来不特殊的角',
        steps: [
          '观察目标角与已知角的和差倍数关系，如 $\\alpha=(\\alpha+\\beta)-\\beta$、$2\\alpha=(\\alpha+\\beta)+(\\alpha-\\beta)$',
          '先根据已知角各自的范围把两个角的范围缩小，再展开套公式算值',
        ],
      },
      {
        title: '正切和差变形公式法',
        trigger: '见到 $\\tan\\alpha+\\tan\\beta+\\tan\\alpha\\tan\\beta$ 等对称结构',
        steps: [
          '套变形公式 $\\tan\\alpha+\\tan\\beta=\\tan(\\alpha+\\beta)(1-\\tan\\alpha\\tan\\beta)$ 整体合并',
          '遇到 $1=\\tan\\frac{\\pi}{4}$ 可直接逆用 $\\frac{1+\\tan x}{1-\\tan x}=\\tan(\\frac{\\pi}{4}+x)$',
        ],
      },
    ],
    pitfalls: '余弦展开式中间符号记反（加变减、减变加）；“给值求角”忘记缩角排除多余解。',
  },
  {
    id: 'kp_trig_double',
    name: '二倍角与升角降幂公式',
    grade: 1,
    book: '必修第二册',
    chapter: '第10章 三角恒等变换',
    logicTrack: '三角与解三角形',
    logicOrder: 7,
    prereqIds: ['kp_trig_id'],
    concepts: '二倍角公式及核心变形——降幂扩角公式与“1”的三角替换。',
    formulas: ['\\sin 2\\alpha=2\\sin\\alpha\\cos\\alpha,\\quad \\cos 2\\alpha=2\\cos^2\\alpha-1=1-2\\sin^2\\alpha', '\\cos^2\\alpha=\\dfrac{1+\\cos 2\\alpha}{2},\\quad \\sin^2\\alpha=\\dfrac{1-\\cos 2\\alpha}{2}'],
    solvingMethods: [
      {
        title: '“见平方先降幂”法',
        trigger: '式子中同时出现 $\\sin^2 x$、$\\cos^2 x$ 和 $\\sin x\\cos x$，求周期/最值/单调性',
        steps: [
          '用降幂公式把 $\\sin^2 x$、$\\cos^2 x$ 全换成 $\\cos 2x$',
          '用二倍角把 $\\sin x\\cos x$ 换成 $\\frac{1}{2}\\sin 2x$',
          '整理成 $a\\sin 2x+b\\cos 2x+c$ 接辅助角公式一步完成',
        ],
      },
      {
        title: '“去根号造完全平方”法',
        trigger: '化简 $\\sqrt{1+\\sin 2x}$ 或 $\\sqrt{1-\\cos 2x}$',
        steps: [
          '利用 $1+\\sin 2x=(\\sin x+\\cos x)^2$ 与 $1-\\cos 2x=2\\sin^2 x$ 凑出平方',
          '去根号务必套绝对值，再结合 $x$ 所在区间确定正负',
        ],
      },
    ],
    pitfalls: '去根号忘记加绝对值；二倍角余弦展开把 $1-2\\sin^2\\alpha$ 与 $2\\cos^2\\alpha-1$ 写混。',
  },
  {
    id: 'kp_trig_aux',
    name: '辅助角公式与三角最值综合',
    grade: 1,
    book: '必修第二册',
    chapter: '第10章 三角恒等变换',
    logicTrack: '三角与解三角形',
    logicOrder: 8,
    prereqIds: ['kp_trig_double', 'kp_trig_prop'],
    concepts: '辅助角公式将同角正余弦线性组合化为单一正弦型函数 $A\\sin(\\omega x+\\varphi)$。',
    formulas: ['a\\sin x+b\\cos x=\\sqrt{a^2+b^2}\\sin(x+\\varphi),\\;\\tan\\varphi=\\dfrac{b}{a}'],
    solvingMethods: [
      {
        title: '“合一变形”标准三步法',
        trigger: '化简 $a\\sin\\omega x+b\\cos\\omega x$（如 $\\sqrt{3}\\sin x-\\cos x$）',
        steps: [
          '提取公因式 $R=\\sqrt{a^2+b^2}$',
          '认出括号里 $\\frac{a}{R}=\\cos\\varphi, \\frac{b}{R}=\\sin\\varphi$（常见 $\\frac{1}{2},\\frac{\\sqrt{3}}{2},\\frac{\\sqrt{2}}{2}$）',
          '逆用两角和正弦合并为 $R\\sin(\\omega x+\\varphi)$',
        ],
      },
      {
        title: '换元二次函数法（含 $\\sin x\\pm\\cos x$ 与 $\\sin 2x$）',
        trigger: '函数同时含 $\\sin x+\\cos x$ 与 $\\sin x\\cos x$',
        steps: [
          '令 $t=\\sin x+\\cos x=\\sqrt{2}\\sin(x+\\frac{\\pi}{4})$（注意由 $x$ 范围定 $t$ 范围，全实数时 $t\\in[-\\sqrt{2},\\sqrt{2}]$）',
          '用 $\\sin x\\cos x=\\frac{t^2-1}{2}$ 换成关于 $t$ 的二次函数求最值',
        ],
      },
    ],
    pitfalls: '辅助角确定 $\\varphi$ 所在象限时错看正负号；换元 $t=\\sin x+\\cos x$ 忘标 $t$ 的区间边界。',
  },

  // 第11章 解三角形
  {
    id: 'kp_trig_law',
    name: '正弦定理与边角互化',
    grade: 1,
    book: '必修第二册',
    chapter: '第11章 解三角形',
    logicTrack: '三角与解三角形',
    logicOrder: 9,
    prereqIds: ['kp_trig_aux'],
    concepts: '正弦定理及外接圆半径 $R$ 的联系，用于边角互化与已知两角一边解三角形。',
    formulas: ['\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}=2R'],
    solvingMethods: [
      {
        title: '齐次式边角统一法',
        trigger: '条件等式每一项关于边 $a,b,c$ 的次数完全相同（如 $a\\cos B+b\\cos A=c$）',
        steps: [
          '优先全部“边化角”：$a=2R\\sin A$ 等，约掉公因子 $2R$',
          '利用 $A+B+C=\\pi$ 消去一角（如 $\\sin C=\\sin(A+B)$），展开合并求目标角',
        ],
      },
      {
        title: '大边对大角验解数法',
        trigger: '已知两边和其中一边对角（SSA），求另一角或判断解的个数',
        steps: [
          '用正弦定理算出 $\\sin B$',
          '若 $b>a$ 且算得 $\\sin B\\in(0,1)$ 则有两解（锐角+钝角）；若 $b\\le a$ 则 $B$ 必为锐角只有一解',
        ],
      },
    ],
    pitfalls: '忘记检验 $A+B<\\pi$ 导致保留增根；在三角形中把 $\\sin A=\\sin B$ 以外的 $\\cos A=\\cos B$ 误判有两解。',
  },
  {
    id: 'kp_trig_cos',
    name: '余弦定理与三角形形状判断',
    grade: 1,
    book: '必修第二册',
    chapter: '第11章 解三角形',
    logicTrack: '三角与解三角形',
    logicOrder: 10,
    prereqIds: ['kp_trig_law'],
    concepts: '余弦定理的边/角两种形式，用于“两边一夹角”“三边”解三角形及锐/钝角判断。',
    formulas: ['a^2=b^2+c^2-2bc\\cos A', '\\cos A=\\dfrac{b^2+c^2-a^2}{2bc}'],
    solvingMethods: [
      {
        title: '“角化边”判形状/求角法',
        trigger: '条件含 $a^2+b^2-c^2=\\lambda ab$ 或 $\\cos A, \\cos B$ 与边混合',
        steps: [
          '用余弦定理把 $\\cos A$ 全部换成边的分式，去分母消元化简',
          '若判断锐/钝角，只需算出最大边对应的余弦值正负即可',
        ],
      },
      {
        title: '中线/角平分线双三角形列式法',
        trigger: '三角形内部出现中线 $AD$ 或角平分线 $AD$',
        steps: [
          '中线：在 $\\triangle ABD$ 与 $\\triangle ACD$ 中对互补角 $\\angle ADB$ 与 $\\angle ADC$ 用余弦定理相加消去 $\\cos$（或向量法平方）',
          '角平分线：首选等面积法 $S_{\\triangle ABC}=S_{\\triangle ABD}+S_{\\triangle ACD}$ 秒求长度',
        ],
      },
    ],
    pitfalls: '角平分线与中线混用；只检验一角为锐角就误判整个三角形为锐角三角形。',
  },
  {
    id: 'kp_trig_range',
    name: '三角形面积、周长与最值范围',
    grade: 1,
    book: '必修第二册',
    chapter: '第11章 解三角形',
    logicTrack: '三角与解三角形',
    logicOrder: 11,
    prereqIds: ['kp_trig_cos', 'kp_ineq_basic'],
    concepts: '解三角形解答题第(2)问最核心考点：给定一角与对边求周长或面积最值/范围。',
    formulas: ['S_{\\triangle}=\\dfrac{1}{2}ab\\sin C=\\dfrac{abc}{4R}'],
    solvingMethods: [
      {
        title: '均值不等式求最值法（普通三角形）',
        trigger: '已知角 $A$ 和对边 $a$，求 $b+c$ 或面积 $S$ 的最大值（无锐角限制）',
        steps: [
          '写余弦定理：$a^2=b^2+c^2-2bc\\cos A=(b+c)^2-2bc(1+\\cos A)$',
          '求 $bc$ 最大用 $b^2+c^2\\ge 2bc$；求 $b+c$ 最大用 $bc\\le\\frac{(b+c)^2}{4}$',
        ],
      },
      {
        title: '化一角用三角值域法（锐角/限定范围必用！）',
        trigger: '题干明确写“锐角三角形”或给出某角范围，求周长/面积/边长比值范围',
        steps: [
          '用正弦定理把边全部化成 $\\sin B, \\sin C$，再用 $C=\\pi-A-B$ 消成只含 $B$ 的三角函数',
          '写出**全部三个角**都在 $(0,\\frac{\\pi}{2})$ 的不等式组，精准锁定 $B$ 的范围后再读三角值域',
        ],
      },
    ],
    pitfalls: '锐角三角形题误用基本不等式（常取不到锐角！）；漏列第三个角 $C<\\frac{\\pi}{2}$ 导致范围偏大。',
  },

  // 第12章 复数
  {
    id: 'kp_complex',
    name: '复数概念、共轭与四则运算',
    grade: 1,
    book: '必修第二册',
    chapter: '第12章 复数',
    logicTrack: '数列与复数主线',
    logicOrder: 1,
    prereqIds: ['kp_vec_coord'],
    concepts: '虚数单位 $i$、实部/虚部、纯虚数条件、共轭复数 $\\bar{z}$ 及加减乘除运算。',
    formulas: ['i^2=-1,\\quad i^{4k+r}=i^r', '\\dfrac{a+bi}{c+di}=\\dfrac{(a+bi)(c-di)}{c^2+d^2}'],
    solvingMethods: [
      {
        title: '分母实数化除法法则',
        trigger: '化简形如 $z=\\frac{2+i}{1-2i}$ 的复数分式',
        steps: [
          '分子分母同时乘以分母的共轭复数（虚部变号）',
          '分母直接变为实数 $c^2+d^2$，分子展开并把 $i^2$ 换成 $-1$ 合并实部与虚部',
        ],
      },
      {
        title: '待定复数方程法',
        trigger: '等式中同时出现 $z$ 与 $\\bar{z}$（如 $z+2\\bar{z}=3+i$）',
        steps: [
          '直接设 $z=a+bi$（$a,b\\in\\mathbb{R}$），则 $\\bar{z}=a-bi$',
          '按“复数相等 $\\iff$ 实部等于实部且虚部等于虚部”列方程组解出 $a,b$',
        ],
      },
    ],
    pitfalls: '把 $a+bi$ 的虚部错写成 $bi$（虚部是实数 $b$）；纯虚数漏写“实部为 0 且虚部不为 0”。',
  },
  {
    id: 'kp_complex_geo',
    name: '复数模长与复平面几何意义',
    grade: 1,
    book: '必修第二册',
    chapter: '第12章 复数',
    logicTrack: '数列与复数主线',
    logicOrder: 2,
    prereqIds: ['kp_complex'],
    concepts: '复数 $z=a+bi$ 与复平面点 $(a,b)$、向量一一对应，及模长的距离意义。',
    formulas: ['|z|=\\sqrt{a^2+b^2},\\quad |z_1z_2|=|z_1||z_2|,\\quad z\\bar{z}=|z|^2', '|z-z_0|=r\\iff\\text{以 }z_0\\text{ 为圆心、}r\\text{ 为半径的圆}'],
    solvingMethods: [
      {
        title: '模长拆解速算法',
        trigger: '仅需计算分式/乘积复数的模长（如 $\\left|\\frac{(1+i)^3}{3-4i}\\right|$）',
        steps: [
          '不必先做复数除法，直接用 $\\left|\\frac{z_1}{z_2}\\right|=\\frac{|z_1|}{|z_2|}$ 和 $|z^n|=|z|^n$',
          '记住常用勾股模：$|3\\pm 4i|=5$，$|1\\pm i|=\\sqrt{2}$',
        ],
      },
      {
        title: '圆周轨迹距离最值法',
        trigger: '已知 $|z-z_0|=r$，求 $|z-z_1|$ 的最大/最小值',
        steps: [
          '直接画复平面上的圆（圆心 $z_0$，半径 $r$）与定点 $z_1$',
          '最大值为 $|z_1-z_0|+r$，最小值为 $||z_1-z_0|-r|$',
        ],
      },
    ],
    pitfalls: '忘记复数不能直接比大小（只能比模长）；把 $|z+1-i|$ 的圆心符号写反（应为 $(-1,1)$）。',
  },

  // 第13章 立体几何初步
  {
    id: 'kp_solid_shape',
    name: '表面积、体积与斜二测直观图',
    grade: 1,
    book: '必修第二册',
    chapter: '第13章 立体几何初步',
    logicTrack: '平面空间向量与立体几何',
    logicOrder: 5,
    prereqIds: ['kp_vec_dot'],
    concepts: '柱、锥、台、球的表面积与体积公式，以及斜二测画法与原图面积比。',
    formulas: ['V_{\\text{锥}}=\\dfrac{1}{3}Sh,\\quad S_{\\text{圆台侧}}=\\pi(r_1+r_2)l', 'S_{\\text{直观}}=\\dfrac{\\sqrt{2}}{4}S_{\\text{原}}'],
    solvingMethods: [
      {
        title: '割补 / 展开平面法',
        trigger: '求几何体表面两点沿表面爬行的最短路径，或不规则多面体体积',
        steps: [
          '表面最短距离：把相邻侧面展开到同一平面，直接连线段求长度',
          '不规则体积：优先用“规则大几何体体积 $-$ 挖去的小三棱锥体积”',
        ],
      },
      {
        title: '斜二测口诀还原法',
        trigger: '已知直观图求原平面图边长或面积',
        steps: [
          '口诀：“横不变（平行 $x$ 轴），纵减半（平行 $y$ 轴），夹角变 $45^\\circ$”',
          '只求面积时直接乘 $2\\sqrt{2}$ 还原原图面积',
        ],
      },
    ],
    pitfalls: '锥体体积错漏 $\\frac{1}{3}$ 系数；混淆圆台母线长 $l$ 与高 $h$。',
  },
  {
    id: 'kp_solid_sphere',
    name: '外接球与内切球经典模型',
    grade: 1,
    book: '必修第二册',
    chapter: '第13章 立体几何初步',
    logicTrack: '平面空间向量与立体几何',
    logicOrder: 6,
    prereqIds: ['kp_solid_shape'],
    concepts: '高考高频压轴小题：多面体外接球半径 $R$ 与内切球半径 $r$ 的通用求解模型。',
    formulas: ['4R^2=a^2+b^2+c^2\\;(\\text{补成长方体})', 'r=\\dfrac{3V}{S_{\\text{表}}}\\;(\\text{任意多面体内切球})'],
    solvingMethods: [
      {
        title: '补形法（直棱柱 / 三条两两垂直）',
        trigger: '墙角型三棱锥（三条棱两两垂直）或直棱柱/圆柱求外接球',
        steps: [
          '直接补成长方体，体对角线即外接球直径：$2R=\\sqrt{a^2+b^2+c^2}$',
          '直棱柱通用公式：$R^2=r_{\\text{底}}^2+\\left(\\frac{h}{2}\\right)^2$（$r_{\\text{底}}$ 由底面正弦定理 $\\frac{a}{2\\sin A}$ 算）',
        ],
      },
      {
        title: '等体积法求内切球半径',
        trigger: '求三棱锥、正四面体或多面体的内切球半径/体积',
        steps: [
          '连接球心与所有顶点，将多面体拆成多个以 $r$ 为高的小棱锥',
          '直接套 $r=\\frac{3V}{S_{\\text{表}}}$，免画复杂图形',
        ],
      },
    ],
    pitfalls: '把正四面体外接球半径与内切球半径弄反（外接是内切的 3 倍：$R=\\frac{\\sqrt{6}}{4}a, r=\\frac{\\sqrt{6}}{12}a$）。',
  },
  {
    id: 'kp_solid_pos',
    name: '空间点线面平行判定与性质',
    grade: 1,
    book: '必修第二册',
    chapter: '第13章 立体几何初步',
    logicTrack: '平面空间向量与立体几何',
    logicOrder: 7,
    prereqIds: ['kp_solid_shape'],
    concepts: '线线平行、线面平行、面面平行的判定定理与性质定理转化网络。',
    formulas: ['l\\parallel m,\\;m\\subset\\alpha,\\;l\\not\\subset\\alpha\\Rightarrow l\\parallel\\alpha', 'a,b\\subset\\beta,\\;a\\cap b=P,\\;a\\parallel\\alpha,\\;b\\parallel\\alpha\\Rightarrow\\beta\\parallel\\alpha'],
    solvingMethods: [
      {
        title: '证线面平行两大必杀技',
        trigger: '解答题第(1)问要求证明某直线 $l\\parallel$ 平面 $\\alpha$',
        steps: [
          '招式一（中位线法）：题干出现两个中点，直接连中位线造线线平行',
          '招式二（平行四边形法）：遇比例点/平行关系，在 $\\alpha$ 内找或作线段使之与 $l$ 平行且相等',
          '答题模板写齐三条件：$l\\not\\subset\\alpha$、$m\\subset\\alpha$、$l\\parallel m$',
        ],
      },
      {
        title: '补面面平行桥梁法',
        trigger: '中位线不够直观，难直接在平面 $\\alpha$ 内找到平行线',
        steps: [
          '过直线 $l$ 找或作一个辅助平面 $\\beta$，先证 $\\beta\\parallel\\alpha$',
          '由面面平行性质直接推出 $l\\parallel\\alpha$',
        ],
      },
    ],
    pitfalls: '解答题证明线面平行漏写“$l\\not\\subset\\alpha$”或证面面平行漏写“相交直线”，必扣步骤分。',
  },
  {
    id: 'kp_solid_perp',
    name: '空间点线面垂直判定与性质',
    grade: 1,
    book: '必修第二册',
    chapter: '第13章 立体几何初步',
    logicTrack: '平面空间向量与立体几何',
    logicOrder: 8,
    prereqIds: ['kp_solid_pos'],
    concepts: '线线垂直、线面垂直、面面垂直的互证关系及常见垂直辅助线构造。',
    formulas: ['l\\perp m,\\;l\\perp n,\\;m,n\\subset\\alpha,\\;m\\cap n=P\\Rightarrow l\\perp\\alpha', '\\alpha\\perp\\beta,\\;\\alpha\\cap\\beta=a,\\;l\\subset\\alpha,\\;l\\perp a\\Rightarrow l\\perp\\beta'],
    solvingMethods: [
      {
        title: '面面垂直“见交线作垂线”法',
        trigger: '题干给出平面 $\\alpha\\perp\\beta$，需要证明线面垂直或找建系高线',
        steps: [
          '立即定位两平面的交线 $a$',
          '在其中一个平面内利用等腰三角形中线或直角边垂直于交线 $a$',
          '套性质定理直接得到该直线垂直于另一整个平面',
        ],
      },
      {
        title: '线面垂直转线线垂直法',
        trigger: '需要证明两条看似不共面的异面直线 $a\\perp b$',
        steps: [
          '选择其中一条线 $a$，证明 $a$ 垂直于包含 $b$ 的某个平面 $\\alpha$',
          '一旦证得 $a\\perp\\alpha$，即可顺理成章写下 $a\\perp b$',
        ],
      },
    ],
    pitfalls: '证明线面垂直时漏写“$m,n$ 相交”条件；误把“垂直于平面内无数条直线”等价于线面垂直。',
  },
  {
    id: 'kp_solid_angle',
    name: '传统几何法求角与等体积法求距',
    grade: 1,
    book: '必修第二册',
    chapter: '第13章 立体几何初步',
    logicTrack: '平面空间向量与立体几何',
    logicOrder: 9,
    prereqIds: ['kp_solid_perp'],
    concepts: '不建系情况下的异面直线角、线面角、二面角几何作法以及等体积法求点面距。',
    formulas: ['d=\\dfrac{3V_{A-BCD}}{S_{\\triangle BCD}}\\quad (\\text{等体积法})'],
    solvingMethods: [
      {
        title: '等体积转换法（免找垂足！）',
        trigger: '三棱锥求某个顶点到对面平面的高/距离',
        steps: [
          '换一个容易算底面积和高的顶点，先算出 $V_{A-BCD}$',
          '再套 $V_{A-BCD}=\\frac{1}{3}S_{\\triangle BCD}\\cdot d$ 直接反解点面距 $d$',
        ],
      },
      {
        title: '平移/射影找角三板斧',
        trigger: '高一阶段或选填题快速求空间角',
        steps: [
          '异面直线角：过中点作平行线把两条线平移到同一三角形内用余弦定理',
          '线面角：过斜线上一点作面垂线找射影；二面角：用三垂线定理在交线处作平面角',
        ],
      },
    ],
    pitfalls: '异面直线所成角范围是 $(0,\\frac{\\pi}{2}]$，算出钝角余弦必须取绝对值。',
  },

  // 第14章 统计（必修二）
  {
    id: 'kp_stat_basic',
    name: '抽样与频率分布直方图',
    grade: 1,
    book: '必修第二册',
    chapter: '第14章 统计',
    logicTrack: '计数原理与概率统计',
    logicOrder: 1,
    prereqIds: [],
    concepts: '简单随机抽样、分层随机抽样与频率分布直方图的纵轴、面积含义。',
    formulas: ['\\text{频率}=\\text{组距}\\times\\text{纵坐标},\\quad \\sum\\text{矩形面积}=1'],
    solvingMethods: [
      {
        title: '直方图读数两步法',
        trigger: '从频率分布直方图求未知高度 $a$、中位数或某区间人数',
        steps: [
          '先利用“所有矩形高度之和 $\\times$ 组距 $=1$”求出未知高度 $a$',
          '求某区间频率/人数务必用“高度 $\\times$ 组距”，求中位数找到累计面积恰为 $0.5$ 的横坐标',
        ],
      },
      {
        title: '分层抽样按比例缩放',
        trigger: '不同群体按比例抽样求各层人数',
        steps: [
          '先算抽样比 $k=\\frac{\\text{样本容量}}{\\text{总体容量}}$',
          '各层抽取人数 $=$ 该层总体人数 $\\times k$',
        ],
      },
    ],
    pitfalls: '最常见错误：把直方图纵坐标直接当成频率，忘记乘以组距！',
  },
  {
    id: 'kp_stat_num',
    name: '百分位数、均值与分层方差',
    grade: 1,
    book: '必修第二册',
    chapter: '第14章 统计',
    logicTrack: '计数原理与概率统计',
    logicOrder: 2,
    prereqIds: ['kp_stat_basic'],
    concepts: '第 $p$ 百分位数计算规则，众数、中位数、平均数、方差及分层合并均值方差。',
    formulas: ['\\bar{x}_{\\text{总}}=\\dfrac{n_1\\bar{x}_1+n_2\\bar{x}_2}{n_1+n_2}', 's_{\\text{总}}^2=\\dfrac{n_1[s_1^2+(\\bar{x}_1-\\bar{x})^2]+n_2[s_2^2+(\\bar{x}_2-\\bar{x})^2]}{n_1+n_2}'],
    solvingMethods: [
      {
        title: '第 $p$ 百分位数标准算法',
        trigger: '给出一组数据求第 75 / 80 / 60 百分位数',
        steps: [
          '第一步务必先把数据**从小到大排序**（漏排序必错！）',
          '计算位置 $i=n\\times p\\%$',
          '若 $i$ 为整数，取第 $i$ 和第 $i+1$ 个数的平均值；若不是整数，向上取整找对应数',
        ],
      },
      {
        title: '线性变换速算法',
        trigger: '已知原数据均值 $\\bar{x}$ 与方差 $s^2$，求新数据 $ax_i+b$ 的均值方差',
        steps: [
          '新均值 $=a\\bar{x}+b$（乘除加减全跟变）',
          '新方差 $=a^2 s^2$（平移 $+b$ 不影响离散程度，系数平方）',
        ],
      },
    ],
    pitfalls: '算百分位数忘先排序；整数索引忘记取第 $i$ 与第 $i+1$ 项平均值；合并方差漏加组间差平方。',
  },

  // 第15章 概率（必修二）
  {
    id: 'kp_prob_basic',
    name: '古典概型与列举计数',
    grade: 1,
    book: '必修第二册',
    chapter: '第15章 概率',
    logicTrack: '计数原理与概率统计',
    logicOrder: 3,
    prereqIds: ['kp_stat_num'],
    concepts: '样本空间、基本事件等可能性与古典概型概率计算公式。',
    formulas: ['P(A)=\\dfrac{n(A)}{n(\\Omega)}'],
    solvingMethods: [
      {
        title: '“列表/树状图”无遗漏列举法',
        trigger: '两次掷骰子、摸两球或小规模先后抽取问题',
        steps: [
          '先明确是“有序”（放回/依次）还是“无序”（同时取出），确保分子分母口径绝对一致',
          '用表格或树状图完整列出样本点，避免重复或漏算',
        ],
      },
      {
        title: '正难则反（对立事件）',
        trigger: '题干出现“至少一个”“至多”“不全是”等字样',
        steps: [
          '直接写出反面事件（如“至少 1 个红球”的反面是“全是白球”）',
          '用 $P(A)=1-P(\\bar{A})$ 一步得出结果',
        ],
      },
    ],
    pitfalls: '分子按无序计算而分母按有序计算，导致概率差一倍；忽略等可能性前提。',
  },
  {
    id: 'kp_prob_indep',
    name: '互斥、对立与相互独立事件',
    grade: 1,
    book: '必修第二册',
    chapter: '第15章 概率',
    logicTrack: '计数原理与概率统计',
    logicOrder: 4,
    prereqIds: ['kp_prob_basic'],
    concepts: '辨析互斥、对立与相互独立关系，掌握概率加法公式与独立乘法公式。',
    formulas: ['P(A\\cup B)=P(A)+P(B)-P(AB)', 'A,B\\text{ 相互独立}\\iff P(AB)=P(A)P(B)'],
    solvingMethods: [
      {
        title: '事件关系定义验算法',
        trigger: '判断两事件是否互斥、对立或独立',
        steps: [
          '互斥：不能同时发生（$P(AB)=0$）；对立：互斥且必有一个发生（$P(A)+P(B)=1$）',
          '独立：不要凭生活直觉猜，必须算出 $P(A)$、$P(B)$、$P(AB)$ 检验 $P(AB)=P(A)P(B)$ 是否成立',
        ],
      },
      {
        title: '独立事件分情况加法',
        trigger: '甲乙丙独立答题/比赛，求“恰好过关 2 人”或“至少命中 1 次”',
        steps: [
          '至少 1 次一律用 $1-(1-p_1)(1-p_2)(1-p_3)$',
          '恰好 2 次拆成互斥的各组合并分别乘积再相加',
        ],
      },
    ],
    pitfalls: '把互斥事件误用乘法公式；误以为互斥的两事件一定独立（正概率下互斥必不独立）。',
  },
];
