import type { KpSeed } from './seedTypes';

export const CHEMISTRY_RENJIAO_XB_SEEDS: KpSeed[] = [
  {
    id: 'chem_therm_enthalpy',
    name: '反应热、焓变与热化学方程式',
    grade: 2,
    book: '选择性必修1 化学反应原理',
    chapter: '第一章 化学反应的热效应',
    logicTrack: '化学反应原理与电化学',
    logicOrder: 3,
    prereqIds: ['chem_prin_heat_cell', 'chem_struc_bond', 'chem_mole_basic'],
    concepts:
      '恒压条件下化学反应的反应热等于焓变 $\\Delta H$；$\\Delta H<0$ 为放热反应，$\\Delta H>0$ 为吸热反应。宏观上取决于生成物与反应物总能量之差，微观上取决于断键吸热与成键放热之差。中和热是指稀强酸与稀强碱反应生成 $1\\,\\mathrm{mol}\\,\\mathrm{H_2O(l)}$ 时的反应热（约 $-57.3\\,\\mathrm{kJ\\cdot mol^{-1}}$）；燃烧热要求 $1\\,\\mathrm{mol}$ 纯物质完全燃烧生成指定稳定氧化物。',
    formulas: [
      '焓变与键能关系：$\\Delta H = \\sum E(\\text{反应物断键}) - \\sum E(\\text{生成物成键})$',
      '热化学方程式示例：$\\mathrm{H_2(g)} + \\frac{1}{2}\\mathrm{O_2(g)} = \\mathrm{H_2O(l)}\\quad \\Delta H = -285.8\\,\\mathrm{kJ\\cdot mol^{-1}}$',
      '中和热计算：$\\Delta H = -\\frac{c\\cdot m\\cdot \\Delta t}{n(\\mathrm{H_2O})}$',
    ],
    solvingMethods: [
      {
        title: '热化学方程式正误判别',
        trigger: '判断热化学方程式书写或比较 $\\Delta H$ 大小时',
        steps: [
          '核查各物质的聚集状态（$\\mathrm{g、l、s、aq}$）是否标注完整且与反应条件相符。',
          '核查 $\\Delta H$ 正负号、单位（$\\mathrm{kJ\\cdot mol^{-1}}$）及数值是否与化学计量数成正比。',
          '比较 $\\Delta H$ 大小时必须连同正负号一起比较（放热越多，$\\Delta H$ 越小）。',
        ],
      },
      {
        title: '键能估算与燃烧热/中和热辨析',
        trigger: '已知键能求 $\\Delta H$ 或判定燃烧热/中和热数值时',
        steps: [
          '画出分子结构式数清化学键数目（注意 $\\mathrm{SiO_2}$ 每摩尔含 $4\\,\\mathrm{mol}$ $\\mathrm{Si-O}$ 键、白磷含 $6\\,\\mathrm{mol}$ $\\mathrm{P-P}$ 键）。',
          '代入“断键总和减成键总和”求出 $\\Delta H$ 并带符号检查。',
          '核对燃烧热产物是否为指定稳定态：$\\mathrm{C\\to CO_2(g)}$、$\\mathrm{H\\to H_2O(l)}$、$\\mathrm{S\\to SO_2(g)}$。',
        ],
      },
    ],
    pitfalls:
      '混淆“反应放出热量”与“$\\Delta H$”的符号，或比较 $\\Delta H$ 时只比绝对值而漏掉负号；写燃烧热热化学方程式时误将液态水写成 $\\mathrm{H_2O(g)}$。',
  },
  {
    id: 'chem_therm_hess',
    name: '盖斯定律与反应热计算',
    grade: 2,
    book: '选择性必修1 化学反应原理',
    chapter: '第一章 化学反应的热效应',
    logicTrack: '化学反应原理与电化学',
    logicOrder: 4,
    prereqIds: ['chem_therm_enthalpy'],
    concepts:
      '化学反应的反应热只与反应体系的始态和终态有关，而与反应的途径无关，这就是盖斯定律。利用盖斯定律可以将难以直接测定的反应（如反应极慢、有副反应）通过已知热化学方程式的线性组合间接求得 $\\Delta H$。',
    formulas: [
      '路径叠加关系：$\\Delta H = \\Delta H_1 + \\Delta H_2 = \\Delta H_3 + \\Delta H_4 + \\Delta H_5$',
      '方程式线性组合：目标式 $= a\\cdot(1) + b\\cdot(2) \\Rightarrow \\Delta H = a\\Delta H_1 + b\\Delta H_2$',
    ],
    solvingMethods: [
      {
        title: '唯一物种定位法（盖斯定律配平）',
        trigger: '给出 2～4 个已知热化学方程式求目标反应 $\\Delta H$ 时',
        steps: [
          '在目标方程式中圈出只在一个已知方程式中出现的物质（唯一物种）。',
          '根据唯一物种的位置（反应物/生成物）和计量数确定对应已知方程式的乘数与正反号。',
          '将变形后的方程式相加，核对中间产物是否完全消去，同步叠加 $\\Delta H$。',
        ],
      },
      {
        title: '标准摩尔生成焓/能量循环法',
        trigger: '题目给出物质相对能量图或循环转化流程图时',
        steps: [
          '确定循环中“始态”和“终态”，区分同向相加、反向相减。',
          '若给出各物质燃烧热数据，可用 $\\Delta H = \\sum \\Delta H_{\\text{燃}}(\\text{反应物}) - \\sum \\Delta H_{\\text{燃}}(\\text{生成物})$ 快速求解。',
        ],
      },
    ],
    pitfalls:
      '热化学方程式反向或倍乘时忘记同步改变 $\\Delta H$ 的正负号或系数；可逆反应标注的 $\\Delta H$ 误当作“投入 $1\\,\\mathrm{mol}$ 反应物实际放热”（它表示完全转化时的焓变）。',
  },
  {
    id: 'chem_kin_ea',
    name: '反应速率表达与活化能历程图像',
    grade: 2,
    book: '选择性必修1 化学反应原理',
    chapter: '第二章 化学反应速率与化学平衡',
    logicTrack: '化学反应原理与电化学',
    logicOrder: 5,
    prereqIds: ['chem_prin_rate_lim', 'chem_therm_enthalpy'],
    concepts:
      '化学反应速率通常用单位时间内反应物浓度减小或生成物浓度增加来表示，且同一反应各物质速率之比等于化学计量数之比。有效碰撞理论认为：增大浓度/压强增加单位体积活化分子数；升温既增加活化分子百分数又加快运动；催化剂改变反应历程、降低活化能 $E_a$，但不改变 $\\Delta H$ 和平衡转化率。',
    formulas: [
      '平均速率与计量数关系：$v = \\frac{\\Delta c}{\\Delta t}$，$\\frac{v(\\mathrm{A})}{a} = \\frac{v(\\mathrm{B})}{b} = \\frac{v(\\mathrm{C})}{c} = \\frac{v(\\mathrm{D})}{d}$',
      '正逆反应活化能与焓变：$\\Delta H = E_a(\\text{正}) - E_a(\\text{逆})$',
      '速率方程（基元/实验级数）：$v = k\\cdot c^m(\\mathrm{A})\\cdot c^n(\\mathrm{B})$',
    ],
    solvingMethods: [
      {
        title: '多步反应历程与决速步判定',
        trigger: '给出含中间体和过渡态的能量—反应进程图时',
        steps: [
          '数能量峰值确定基元反应步数（几个峰即几步）；处于能谷的是中间体，在主反应前后均出现且消耗后再生的是催化剂。',
          '比较每一步的能垒（峰顶减去该步起点能量），能垒最大的一步即为决速步。',
          '用终态能量减去始态能量读取总反应 $\\Delta H$，判断吸放热。',
        ],
      },
      {
        title: '速率比较与控制变量分析',
        trigger: '比较不同条件或不同物质表示的速率快慢，或分析实验表格数据时',
        steps: [
          '将各选项速率换算为同一物质、同一单位后，再比较数值大小。',
          '分析速率—浓度表格时固定其他浓度，观察单一变量倍增时速率倍增倍数，求出反应级数。',
        ],
      },
    ],
    pitfalls:
      '多步反应中误把“总能量最高点减始态”当作决速步活化能（必须是单步能垒最大者）；误认为恒容充入惰性气体能加快反应速率或改变平衡。',
  },
  {
    id: 'chem_eq_lechat',
    name: '化学平衡状态判定与勒夏特列原理',
    grade: 2,
    book: '选择性必修1 化学反应原理',
    chapter: '第二章 化学反应速率与化学平衡',
    logicTrack: '化学反应原理与电化学',
    logicOrder: 6,
    prereqIds: ['chem_kin_ea'],
    concepts:
      '可逆反应达到化学平衡时具备“逆、等、动、定、变”五大特征。判定是否平衡的本质标志是 $v_{\\text{正}}=v_{\\text{逆}}\\neq 0$ 以及“变量不再变化”。勒夏特列原理指出：改变影响平衡的一个条件（浓度、压强或温度），平衡向减弱这种改变的方向移动，但不能完全抵消该改变。',
    formulas: [
      '平衡速率标志：$\\frac{v_{\\text{正}}(\\mathrm{A})}{a} = \\frac{v_{\\text{逆}}(\\mathrm{B})}{b}$',
      '混合气体平均摩尔质量与密度：$\\bar{M} = \\frac{m_{\\text{气}}}{n_{\\text{气}}}$，$\\rho = \\frac{m_{\\text{气}}}{V}$',
    ],
    solvingMethods: [
      {
        title: '“变量不变”平衡判据法',
        trigger: '选择“能说明反应已达化学平衡状态”的选项时',
        steps: [
          '检查速率选项是否同时包含正、逆方向，且速率比等于化学计量数之比。',
          '检查物理量（压强、$\\rho$、$\\bar{M}$、颜色）在未达平衡时是否随反应进行而变化：恒容且气体物质的量变化时压强是变量；有非气态物质参与时 $\\rho$ 和 $m_{\\text{气}}$ 是变量。',
          '排除恒温恒容全气体反应中的 $\\rho$、等体积反应中的总压强等“恒定不变量”。',
        ],
      },
      {
        title: '勒夏特列移动方向与转化率判断',
        trigger: '改变温度、压强或投料量，问平衡移动及反应物转化率变化时',
        steps: [
          '先判断改变的物理量是否真正改变了气体浓度或温度（恒容充惰性气体浓度不变，平衡不移动）。',
          '按“减弱改变”确定移动方向；注意“压强增大”等效于缩小体积，向气体分子数减小的方向移动。',
          '投料改变时用“增加一种反应物，另一种转化率增大、自身转化率减小”或等效平衡思想判断。',
        ],
      },
    ],
    pitfalls:
      '对气体体积相等的可逆反应，恒容加压时平衡不移动但反应速率加快；把“平衡向正反应方向移动”等同于“所有反应物转化率都增大”。',
  },
  {
    id: 'chem_eq_kc',
    name: '平衡常数 Kc/Kp 与三段式转化率计算',
    grade: 2,
    book: '选择性必修1 化学反应原理',
    chapter: '第二章 化学反应速率与化学平衡',
    logicTrack: '化学反应原理与电化学',
    logicOrder: 7,
    prereqIds: ['chem_eq_lechat', 'chem_mole_basic'],
    concepts:
      '在一定温度下，可逆反应达到平衡时生成物浓度幂之积与反应物浓度幂之积的比值为化学平衡常数 $K_c$（纯固体、纯液体不代入表达式）；气体反应还可用分压定义 $K_p$。$K$ 仅与温度有关，可利用浓度商 $Q_c$ 与 $K_c$ 比较判定反应进行方向。',
    formulas: [
      '浓度平衡常数（$a\\mathrm{A(g)}+b\\mathrm{B(g)}\\rightleftharpoons c\\mathrm{C(g)}+d\\mathrm{D(g)}$）：$K_c = \\frac{c^c(\\mathrm{C})\\cdot c^d(\\mathrm{D})}{c^a(\\mathrm{A})\\cdot c^b(\\mathrm{B})}$',
      '分压平衡常数与分压公式：$p_i = x_i \\cdot p_{\\text{总}} = \\frac{n_i}{n_{\\text{总}}}\\cdot p_{\\text{总}}$，$K_p = \\frac{p^c(\\mathrm{C})\\cdot p^d(\\mathrm{D})}{p^a(\\mathrm{A})\\cdot p^b(\\mathrm{B})}$',
      '反应方向判据：$Q_c < K_c$ 正向进行，$Q_c = K_c$ 平衡，$Q_c > K_c$ 逆向进行',
    ],
    solvingMethods: [
      {
        title: '规范三段式求解法',
        trigger: '已知起始投料和某物质转化率/平衡量/总压，求 $K_c$、$K_p$ 或平衡百分含量时',
        steps: [
          '列出“起始、转化、平衡”三行，全部统一用物质的量（$\\mathrm{mol}$）书写（恒容时可直接用浓度）。',
          '转化行严格按化学计量数比例设未知数 $x$，并用“已知平衡量”或总物质的量变化关系列方程。',
          '求 $K_c$ 务必除以容器体积 $V$；求 $K_p$ 先算平衡总物质的量 $n_{\\text{总}}$ 与各组分摩尔分数 $x_i$，再代入 $p_i=x_i\\cdot p_{\\text{总}}$（恒容恒温时 $p_{\\text{总}}/p_0 = n_{\\text{总}}/n_0$）。',
        ],
      },
      {
        title: '多重反应耦合的 $K$ 运算',
        trigger: '由已知反应平衡常数求目标耦合反应平衡常数时',
        steps: [
          '方程式相加则平衡常数相乘：$K = K_1 \\cdot K_2$。',
          '方程式相减则平衡常数相除：$K = K_1 / K_2$。',
          '方程式乘系数 $n$ 则平衡常数取 $n$ 次方：$K = K_1^n$。',
        ],
      },
    ],
    pitfalls:
      '计算 $K_c$ 时忘记将物质的量除以容器体积 $V$，或者把固体/纯液体写进表达式；恒容体系算 $K_p$ 时误把初始总压 $p_0$ 当作平衡总压 $p_{\\text{总}}$。',
  },
  {
    id: 'chem_eq_graph',
    name: '平衡图像分析与多重平衡',
    grade: 2,
    book: '选择性必修1 化学反应原理',
    chapter: '第二章 化学反应速率与化学平衡',
    logicTrack: '化学反应原理与电化学',
    logicOrder: 8,
    prereqIds: ['chem_eq_kc'],
    concepts:
      '江苏高考常将速率—时间图、含量—时间—温度/压强图与工业多重平衡（主反应与副反应竞争）结合考查。核心思路是区分“动力学控制区（未达平衡，看速率快慢）”与“热力学平衡区（已达平衡，看 $K$ 与移动方向）”，并在多重平衡中引入元素守恒计算各反应进度。',
    formulas: [
      '转化率与选择性定义：$\\alpha(\\mathrm{A}) = \\frac{n_{\\text{转}}(\\mathrm{A})}{n_{\\text{始}}(\\mathrm{A})}$，$S(\\text{主产物}) = \\frac{n_{\\text{生成}}(\\text{主产物})}{n_{\\text{转}}(\\mathrm{A})}$',
      '元素守恒（以碳为例）：$n_{\\text{始}}(\\mathrm{C}) = \\sum n_{\\text{平}}(\\text{含 C 物种})$',
    ],
    solvingMethods: [
      {
        title: '“先拐先平”与“定一议二”读图法',
        trigger: '分析含温度、压强、投料比双变量的平衡曲线图像时',
        steps: [
          '在转化率/含量—时间图中，先出现拐点的曲线先达平衡，说明速率更快，对应温度更高或压强更大。',
          '在双变量图像中先作垂直等温线或等压线（定一），再沿直线比较另一变量增大时纵坐标的变化（议二）。',
          '结合曲线是否出现极大值判断反应前期受速率控制还是全程处于平衡态（拐点前未平衡，升温速率加快；拐点后已平衡，放热反应升温逆移）。',
        ],
      },
      {
        title: '多重平衡原子守恒三段法',
        trigger: '同时发生主反应、副反应，求某反应 $K_p$ 或产物选择性时',
        steps: [
          '分别为每个独立反应设反应进度 $x$、$y$，列出各物种平衡物质的量代数式。',
          '利用碳、氢、氧等元素守恒或题目给出的选择性/转化率联立求出 $x$、$y$。',
          '计算平衡气体总物质的量 $n_{\\text{总}}$ 及目标反应各组分分压，代入目标反应的 $K_p$ 表达式。',
        ],
      },
    ],
    pitfalls:
      '把非平衡态下转化率随温度升高的“峰值左侧”误判为“该反应是吸热反应”；计算选择性时分母错用初始投料量而不是已转化的反应物量。',
  },
  {
    id: 'chem_aq_ka',
    name: '弱电解质电离平衡与 Ka/Kb',
    grade: 2,
    book: '选择性必修1 化学反应原理',
    chapter: '第三章 水溶液中的离子反应与平衡',
    logicTrack: '化学反应原理与电化学',
    logicOrder: 9,
    prereqIds: ['chem_eq_kc'],
    concepts:
      '弱酸、弱碱在水中存在部分电离平衡，电离均为吸热过程，升温促进电离使 $K_a$、$K_b$ 增大。加水稀释促进电离，但弱酸溶液的 $c(\\mathrm{H^+})$ 减小、$\\mathrm{pH}$ 增大；同温下酸的 $K_a$ 越大酸性越强，多元弱酸通常 $K_{a1}\\gg K_{a2}\\gg K_{a3}$。',
    formulas: [
      '一元弱酸电离常数：$K_a = \\frac{c(\\mathrm{H^+})\\cdot c(\\mathrm{A^-})}{c(\\mathrm{HA})}$（弱酸近似：$c(\\mathrm{H^+})\\approx\\sqrt{K_a\\cdot c}$）',
      '共轭酸碱对关系：$K_a(\\mathrm{HA})\\cdot K_b(\\mathrm{A^-}) = K_w$',
      '电离度与稀释近似：$\\alpha = \\frac{c_{\\text{已电离}}}{c_0}$，$K_a \\approx c_0\\alpha^2$',
    ],
    solvingMethods: [
      {
        title: '“强酸制弱酸”与分布分数图像读取',
        trigger: '给出多元弱酸各形态分布分数 $\\delta$—$\\mathrm{pH}$ 曲线求 $K_a$ 时',
        steps: [
          '从左（低 $\\mathrm{pH}$）到右（高 $\\mathrm{pH}$）依次标出 $\\mathrm{H_2A}$、$\\mathrm{HA^-}$、$\\mathrm{A^{2-}}$ 曲线。',
          '找出相邻两曲线的交点，此时两形态浓度相等，直接读出 $K_{ai} = c(\\mathrm{H^+}) = 10^{-\\mathrm{pH}}$（即 $\\mathrm{p}K_{ai} = \\mathrm{pH}$）。',
          '结合 $K_a$ 比较书写离子方程式（如判断 $\\mathrm{CO_2}$ 通入某钠盐溶液生成的酸式盐还是正盐）。',
        ],
      },
      {
        title: '同浓度/同 pH 强弱酸稀释与反应比较',
        trigger: '比较等 $\\mathrm{pH}$ 或等浓度的强酸与弱酸稀释、反应速率及耗碱量时',
        steps: [
          '等 $\\mathrm{pH}$ 强酸与弱酸：弱酸浓度远大于强酸，中和耗碱量弱酸多，加水稀释相同倍数后弱酸 $\\mathrm{pH}$ 变化小。',
          '等体积、等浓度强酸与弱酸：耗碱量相同，但起始时强酸 $c(\\mathrm{H^+})$ 大、反应速率快。',
          '用 $c(\\mathrm{H^+})/c(\\mathrm{HA}) = K_a/c(\\mathrm{A^-})$ 将比值变化转化为单调离子浓度的变化。',
        ],
      },
    ],
    pitfalls:
      '误认为弱酸加水稀释时平衡右移会导致 $c(\\mathrm{H^+})$ 增大（实际上稀释体积增大的影响占主导，$c(\\mathrm{H^+})$ 减小）；判断比值时未利用 $K_a$ 消去双变量。',
  },
  {
    id: 'chem_aq_ph',
    name: '水的离子积 Kw 与溶液 pH 计算',
    grade: 2,
    book: '选择性必修1 化学反应原理',
    chapter: '第三章 水溶液中的离子反应与平衡',
    logicTrack: '化学反应原理与电化学',
    logicOrder: 10,
    prereqIds: ['chem_aq_ka'],
    concepts:
      '纯水存在吸热的微弱电离 $\\mathrm{H_2O}\\rightleftharpoons\\mathrm{H^+}+\\mathrm{OH^-}$，水的离子积 $K_w$ 仅随温度升高而增大（$25^\\circ\\mathrm{C}$ 时 $K_w=10^{-14}$）。溶液酸碱性由 $c(\\mathrm{H^+})$ 与 $c(\\mathrm{OH^-})$ 的相对大小决定，而非只看 $\\mathrm{pH}$ 是否等于 $7$；酸碱抑制水电离，可水解盐促进水电离。',
    formulas: [
      '水的离子积：$K_w = c(\\mathrm{H^+})\\cdot c(\\mathrm{OH^-})$（$25^\\circ\\mathrm{C}$ 为 $1.0\\times 10^{-14}$）',
      '溶液 $\\mathrm{pH}$ 定义：$\\mathrm{pH} = -\\lg c(\\mathrm{H^+})$',
      '强碱溶液换算：$c(\\mathrm{H^+}) = \\frac{K_w}{c(\\mathrm{OH^-})}$',
    ],
    solvingMethods: [
      {
        title: '水电离出的 $c_{\\text{水}}(\\mathrm{H^+})$ 追踪法',
        trigger: '计算酸、碱或盐溶液中由水电离出的 $c(\\mathrm{H^+})$ 或 $c(\\mathrm{OH^-})$ 时',
        steps: [
          '任何水溶液中均满足 $c_{\\text{水}}(\\mathrm{H^+}) = c_{\\text{水}}(\\mathrm{OH^-})$。',
          '酸溶液中 $\\mathrm{OH^-}$ 全部来自水，故 $c_{\\text{水}}(\\mathrm{H^+}) = c(\\mathrm{OH^-}) = K_w / c(\\mathrm{H^+})$。',
          '碱溶液中 $\\mathrm{H^+}$ 全部来自水，故 $c_{\\text{水}}(\\mathrm{H^+}) = c(\\mathrm{H^+}) = 10^{-\\mathrm{pH}}$；单水解盐溶液中取较大者（酸式看 $c(\\mathrm{H^+})$，碱式看 $c(\\mathrm{OH^-})$）。',
        ],
      },
      {
        title: '强酸强碱稀释与混合 pH 估算',
        trigger: '求强酸/强碱混合或无限稀释后的 $\\mathrm{pH}$ 时',
        steps: [
          '强酸混强碱先判过量：酸过量算剩余 $c(\\mathrm{H^+})$；碱过量算剩余 $c(\\mathrm{OH^-})$ 再用 $K_w$ 换算为 $c(\\mathrm{H^+})$。',
          '同性混合（酸+酸、碱+碱）分别求混合后 $c(\\mathrm{H^+})$ 或 $c(\\mathrm{OH^-})$，强酸强碱稀释 $10^n$ 倍时 $\\mathrm{pH}$ 改变 $n$（但不能越过中性值 $7$）。',
        ],
      },
    ],
    pitfalls:
      '非 $25^\\circ\\mathrm{C}$ 时仍用 $\\mathrm{pH}=7$ 判断中性（如 $100^\\circ\\mathrm{C}$ 时 $K_w=10^{-12}$，中性为 $\\mathrm{pH}=6$）；计算强碱溶液稀释后 $\\mathrm{pH}$ 时直接对 $c(\\mathrm{OH^-})$ 取负对数而忘记用 $K_w$ 换算。',
  },
  {
    id: 'chem_exp_titr',
    name: '酸碱中和滴定与误差分析',
    grade: 2,
    book: '选择性必修1 化学反应原理',
    chapter: '第三章 水溶液中的离子反应与平衡',
    logicTrack: '化学实验与探究',
    logicOrder: 1,
    prereqIds: ['chem_aq_ph', 'chem_mole_basic'],
    concepts:
      '酸碱中和滴定是用已知浓度的标准液定量测定未知浓度待测液的实验方法。核心操作包括检漏、洗涤、润洗、装液排气泡、调零、滴定控速（右手摇瓶、左手控塞、眼睛注视锥形瓶内颜色变化）和读数（精确到 $0.01\\,\\mathrm{mL}$）。',
    formulas: [
      '滴定计算（一元酸碱）：$c_{\\text{待}} = \\frac{c_{\\text{标}}\\cdot V_{\\text{标}}}{V_{\\text{待}}}$',
      '终点指示剂变色：酚酞（无色 $\\leftrightarrow$ 浅粉红，$8.2\\sim 10.0$），甲基橙（红 $\\leftrightarrow$ 橙 $\\leftrightarrow$ 黄，$3.1\\sim 4.4$）',
    ],
    solvingMethods: [
      {
        title: '“看 $V_{\\text{标}}$ 定结果”误差分析法',
        trigger: '判断洗涤、气泡、俯视/仰视等操作对测定结果偏高/偏低的影响时',
        steps: [
          '统一锚定公式 $c_{\\text{待}} = c_{\\text{标}} V_{\\text{标}} / V_{\\text{待}}$，所有操作均转化为“最终读出的 $V_{\\text{标}}$ 是偏大还是偏小”。',
          '标准液滴定管未润洗、滴定前有气泡滴定后消失、俯视读初值仰视读终值，均导致 $V_{\\text{标}}$ 偏大、结果偏高。',
          '锥形瓶水洗后未润洗对结果无影响；若用待测液润洗锥形瓶则溶质增多，$V_{\\text{标}}$ 偏大、结果偏高。',
        ],
      },
      {
        title: '滴定曲线突变点与指示剂选择',
        trigger: '分析酸碱滴定 $\\mathrm{pH}$—$V$ 曲线并选指示剂或求 $K_a$ 时',
        steps: [
          '强碱滴定弱酸（终点生成强碱弱酸盐显碱性）优先选酚酞；强酸滴定弱碱（终点显酸性）优先选甲基橙。',
          '读取半中和点（加入化学计量点一半体积标准液时），对于弱酸 HA 可近似得 $\\mathrm{pH} \\approx \\mathrm{p}K_a$。',
          '利用滴定终点前后的“电荷守恒”与“中性点 $c(\\mathrm{H^+})=c(\\mathrm{OH^-})$”分析微粒浓度关系。',
        ],
      },
    ],
    pitfalls:
      '滴定管 $0$ 刻度在上方，读数时仰视导致读数偏大、俯视导致读数偏小（与量筒相反）；指示剂变色后未等待半分钟不褪色即提前停止滴定。',
  },
  {
    id: 'chem_aq_hydro',
    name: '盐类水解规律与三大守恒',
    grade: 2,
    book: '选择性必修1 化学反应原理',
    chapter: '第三章 水溶液中的离子反应与平衡',
    logicTrack: '化学反应原理与电化学',
    logicOrder: 11,
    prereqIds: ['chem_aq_ka', 'chem_aq_ph'],
    concepts:
      '强酸弱碱盐水解显酸性，强碱弱酸盐水解显碱性，遵循“有弱才水解，越弱越水解，谁强显谁性”。水解是中和反应的逆过程，属于吸热反应（升温促进水解）。多元弱酸根分步水解且以第一步为主；双水解极彻底的离子对（如 $\\mathrm{Al^{3+}}$ 与 $\\mathrm{HCO_3^-}$）在溶液中不能大量共存。',
    formulas: [
      '水解常数关系：$K_h(\\mathrm{A^-}) = \\frac{K_w}{K_a(\\mathrm{HA})}$，$K_h(\\mathrm{CO_3^{2-}}) = \\frac{K_w}{K_{a2}(\\mathrm{H_2CO_3})}$',
      '以 $\\mathrm{Na_2CO_3}$ 为例（电荷守恒）：$c(\\mathrm{Na^+}) + c(\\mathrm{H^+}) = 2c(\\mathrm{CO_3^{2-}}) + c(\\mathrm{HCO_3^-}) + c(\\mathrm{OH^-})$',
      '以 $\\mathrm{Na_2CO_3}$ 为例（物料守恒）：$c(\\mathrm{Na^+}) = 2\\left[c(\\mathrm{CO_3^{2-}}) + c(\\mathrm{HCO_3^-}) + c(\\mathrm{H_2CO_3})\\right]$',
    ],
    solvingMethods: [
      {
        title: '三步写出三大守恒等式',
        trigger: '写出单一盐或混合溶液的电荷守恒、物料守恒、质子守恒时',
        steps: [
          '电荷守恒：列出溶液中所有阳离子与阴离子，离子电荷数作浓度系数，令正电荷总数等于负电荷总数。',
          '物料守恒：找出不水解离子与水解源核心元素的初始摩尔比，将水解源的所有存在形态合并加和。',
          '质子守恒：直接用“电荷守恒式 $-$ 物料守恒式”消去不参与得失质子的离子（如 $\\mathrm{Na^+}$），避免漏项。',
        ],
      },
      {
        title: '酸式盐酸碱性定量判别',
        trigger: '判断 $\\mathrm{NaHCO_3}$、$\\mathrm{NaHSO_3}$、$\\mathrm{Na_2HPO_4}$ 等酸式盐溶液显酸性还是碱性时',
        steps: [
          '写出酸式根 $\\mathrm{HA^-}$ 的电离常数 $K_{a2}$ 和水解常数 $K_h = K_w / K_{a1}$。',
          '若 $K_{a2} > K_h$（即 $K_{a1}K_{a2} > K_w$），电离占优显酸性（如 $\\mathrm{HSO_3^-}$、$\\mathrm{H_2PO_4^-}$）；反之水解占优显碱性（如 $\\mathrm{HCO_3^-}$、$\\mathrm{HPO_4^{2-}}$）。',
        ],
      },
    ],
    pitfalls:
      '写电荷守恒时漏掉多价离子的系数（如 $2c(\\mathrm{CO_3^{2-}})$）；计算二元弱酸正盐 $\\mathrm{Na_2CO_3}$ 的 $K_h$ 时错用 $K_{a1}$ 代替 $K_{a2}$。',
  },
  {
    id: 'chem_aq_cmp',
    name: '溶液中离子浓度大小比较',
    grade: 2,
    book: '选择性必修1 化学反应原理',
    chapter: '第三章 水溶液中的离子反应与平衡',
    logicTrack: '化学反应原理与电化学',
    logicOrder: 12,
    prereqIds: ['chem_aq_hydro', 'chem_exp_titr'],
    concepts:
      '离子浓度大小比较融合了电离平衡、盐类水解和三大守恒思想，是江苏高考选择题的高频重难点。核心法则为“先反应、定溶质，再主次、后守恒”，牢记单水解/弱电离程度一般很小（主反应 > 副反应 > 水的微弱电离）。',
    formulas: [
      '电荷守恒判据（以 $\\mathrm{HA}$ 与 $\\mathrm{NaA}$ 混合液为例）：$c(\\mathrm{Na^+}) + c(\\mathrm{H^+}) = c(\\mathrm{A^-}) + c(\\mathrm{OH^-})$',
      '中性点直接推论：当 $\\mathrm{pH}=7$（$25^\\circ\\mathrm{C}$）时，必有 $c(\\mathrm{Na^+}) = c(\\mathrm{A^-})$',
    ],
    solvingMethods: [
      {
        title: '“定溶质 + 主次序”排序法',
        trigger: '比较单一盐溶液或等体积混合酸碱溶液中的离子浓度顺序时',
        steps: [
          '先判断能否发生反应及过量情况，明确溶液中最终的主要溶质组成。',
          '找出浓度最大的不水解离子，再依据溶液酸碱性比较主水解/电离产物与 $\\mathrm{H^+}$、$\\mathrm{OH^-}$ 浓度（注意水电离出的 $\\mathrm{H^+}$ 或 $\\mathrm{OH^-}$ 也会贡献少量浓度）。',
          '多元弱酸正盐（如 $\\mathrm{Na_2CO_3}$）中必满足：不水解阳离子 $>$ 酸根 $>$ $\\mathrm{OH^-}$ $>$ 一级水解产物 $>$ 二级水解产物 $>$ $\\mathrm{H^+}$。',
        ],
      },
      {
        title: '电荷守恒快速排错与双溶液混合等式',
        trigger: '题目选项出现带加减号的复杂离子浓度等式或不等式时',
        steps: [
          '若问等式正误，优先写出该混合体系准确的电荷守恒和物料守恒，再做线性加减或移项对比选项。',
          '若问不等式（如比较 $c(\\mathrm{Na^+})$ 与 $c(\\mathrm{A^-})$），直接代入电荷守恒，由题给 $\\mathrm{pH}$ 判断 $c(\\mathrm{H^+})$ 与 $c(\\mathrm{OH^-})$ 大小即可瞬间锁定。',
        ],
      },
    ],
    pitfalls:
      '忽略 $\\mathrm{Na_2CO_3}$ 溶液中水的电离也产生 $\\mathrm{OH^-}$，错把 $c(\\mathrm{HCO_3^-}) > c(\\mathrm{OH^-})$ 判对；混合液中不先判断是否反应就盲目直接套用起始溶液的守恒式。',
  },
  {
    id: 'chem_aq_ksp',
    name: '沉淀溶解平衡与 Ksp 曲线计算',
    grade: 2,
    book: '选择性必修1 化学反应原理',
    chapter: '第三章 水溶液中的离子反应与平衡',
    logicTrack: '化学反应原理与电化学',
    logicOrder: 13,
    prereqIds: ['chem_eq_kc', 'chem_aq_ph'],
    concepts:
      '一定温度下难溶电解质在水中存在沉淀溶解平衡，其溶度积常数 $K_{sp}$ 只与温度有关，与固体量无关。$Q > K_{sp}$ 析出沉淀，$Q = K_{sp}$ 饱和平衡，$Q < K_{sp}$ 沉淀溶解（或未饱和）。工业除杂中通常认为离子浓度 $\\le 10^{-5}\\,\\mathrm{mol\\cdot L^{-1}}$ 时沉淀完全。',
    formulas: [
      '溶度积定义（$\\mathrm{A_mB_n(s)}\\rightleftharpoons m\\mathrm{A^{n+}} + n\\mathrm{B^{m-}}$）：$K_{sp} = c^m(\\mathrm{A^{n+}})\\cdot c^n(\\mathrm{B^{m-}})$',
      '沉淀转化常数（$\\mathrm{AgCl}+\\mathrm{I^-}\\rightleftharpoons\\mathrm{AgI}+\\mathrm{Cl^-}$）：$K = \\frac{c(\\mathrm{Cl^-})}{c(\\mathrm{I^-})} = \\frac{K_{sp}(\\mathrm{AgCl})}{K_{sp}(\\mathrm{AgI})}$',
    ],
    solvingMethods: [
      {
        title: '对数坐标 $K_{sp}$ 曲线读图法',
        trigger: '给出 $-\\lg c(\\mathrm{M^{n+}})$—$-\\lg c(\\mathrm{X^{m-}})$ 或 $\\mathrm{pH}$—$\\lg c$ 直线图时',
        steps: [
          '注意负对数坐标轴方向：$-\\lg c$ 越大，真实离子浓度 $c$ 越小！',
          '在直线上任选一清晰格点，读出坐标还原为 $c(\\mathrm{M^{n+}})$、$c(\\mathrm{X^{m-}})$ 代入 $K_{sp}$ 表达式求出常数。',
          '判断点位在直线的“过饱和侧”还是“未饱和侧”：向浓度变大方向偏离的是过饱和（有沉淀析出）。',
        ],
      },
      {
        title: '分步沉淀与调 pH 除杂计算',
        trigger: '工业流程题中计算金属离子开始沉淀、完全沉淀 $\\mathrm{pH}$ 或共存浓度比时',
        steps: [
          '利用 $c(\\mathrm{OH^-}) = \\sqrt[n]{K_{sp}/c(\\mathrm{M^{n+}})}$ 分别代入起始浓度（开始沉淀）和 $10^{-5}\\,\\mathrm{mol\\cdot L^{-1}}$（完全沉淀）。',
          '由 $K_w$ 换算 $c(\\mathrm{H^+})$ 与 $\\mathrm{pH}$，取“杂质沉淀完全”与“目标离子开始沉淀”之间的 $\\mathrm{pH}$ 区间。',
          '双沉淀共存时直接利用共同阴离子浓度相等计算阳离子浓度比。',
        ],
      },
    ],
    pitfalls:
      '直接用 $K_{sp}$ 数值大小比较不同化学计量类型难溶盐（如 $\\mathrm{AB}$ 型与 $\\mathrm{AB_2}$ 型）的溶解度；在负对数图中把横纵坐标越大误当作离子浓度越大。',
  },
  {
    id: 'chem_echem_galv',
    name: '原电池原理与新型化学电源电极反应',
    grade: 2,
    book: '选择性必修1 化学反应原理',
    chapter: '第四章 化学反应与电能',
    logicTrack: '化学反应原理与电化学',
    logicOrder: 14,
    prereqIds: ['chem_redox_balance', 'chem_prin_heat_cell'],
    concepts:
      '原电池将化学能转化为电能，自发氧化还原反应是前提：负极发生氧化反应（失电子，电子经外电路流向正极），正极发生还原反应（得电子）；内电路中阳离子向正极移动、阴离子向负极移动，离子交换膜（阳膜/阴膜/质子膜）控制迁移方向并防止副反应。',
    formulas: [
      '酸性氢氧燃料电池（正极）：$\\mathrm{O_2} + 4\\mathrm{e^-} + 4\\mathrm{H^+} = 2\\mathrm{H_2O}$',
      '碱性氢氧燃料电池（正极）：$\\mathrm{O_2} + 4\\mathrm{e^-} + 2\\mathrm{H_2O} = 4\\mathrm{OH^-}$',
      '总反应法求另一极：$\\text{正极式} = \\text{总反应式} - \\text{负极式}$',
    ],
    solvingMethods: [
      {
        title: '“环境介质配平”电极方程式书写',
        trigger: '书写新型燃料电池、锂离子/钠离子电池或液流电池的电极反应式时',
        steps: [
          '根据化合价升降确定正负极反应物与产物，写出得失电子数。',
          '依据电解质介质进行电荷守恒配平：酸性用 $\\mathrm{H^+}$、碱性用 $\\mathrm{OH^-}$、熔融碳酸盐用 $\\mathrm{CO_3^{2-}}$、固体氧化物用 $\\mathrm{O^{2-}}$，绝对不能在酸性液中写 $\\mathrm{OH^-}$ 或碱性液中写 $\\mathrm{H^+}$。',
          '最后补齐 $\\mathrm{H_2O}$ 配平氢、氧原子，并用电子守恒检验。',
        ],
      },
      {
        title: '离子交换膜与电极质量变化计算',
        trigger: '判断离子迁移方向、某极室 $\\mathrm{pH}$ 或质量变化时',
        steps: [
          '先标清电子流向（负极→正极）和离子流向（阳正阴负），确认交换膜允许哪类离子通过。',
          '结合转移电子数 $n(\\mathrm{e^-})$ 同时核算“电极本身增减”与“跨膜迁入/迁出离子质量”，得出溶液质量变化。',
        ],
      },
    ],
    pitfalls:
      '二次电池充电时混淆正负极与阴阳极的对应关系（放电负极充电接电源负极作阴极，反应式互逆）；在非水有机电解质或碱性电池中误写出游离 $\\mathrm{H^+}$。',
  },
  {
    id: 'chem_echem_elec',
    name: '电解池、放电顺序与金属腐蚀防护',
    grade: 2,
    book: '选择性必修1 化学反应原理',
    chapter: '第四章 化学反应与电能',
    logicTrack: '化学反应原理与电化学',
    logicOrder: 15,
    prereqIds: ['chem_echem_galv', 'chem_elem_fe'],
    concepts:
      '电解池将电能转化为化学能：与电源正极相连的阳极发生氧化反应，阴极发生还原反应。惰性电极电解时阴离子放电顺序一般为 $\\mathrm{S^{2-}>I^->Br^->Cl^->OH^->}$ 含氧酸根，阳离子放电顺序为 $\\mathrm{Ag^+>Fe^{3+}>Cu^{2+}>H^+>Zn^{2+}>\\cdots}$。金属电化学腐蚀以吸氧腐蚀为主，防护包括牺牲阳极法和外加电流法。',
    formulas: [
      '氯碱工业总反应：$2\\mathrm{NaCl} + 2\\mathrm{H_2O} \\xrightarrow{\\text{通电}} 2\\mathrm{NaOH} + \\mathrm{H_2}\\uparrow + \\mathrm{Cl_2}\\uparrow$',
      '吸氧腐蚀正极反应：$\\mathrm{O_2} + 4\\mathrm{e^-} + 2\\mathrm{H_2O} = 4\\mathrm{OH^-}$',
      '串联电路电子守恒：$n(\\mathrm{e^-}) = \\frac{I\\cdot t}{F}$',
    ],
    solvingMethods: [
      {
        title: '“看电极材料→排放电顺序”电解分析法',
        trigger: '分析电解池产物、溶液 $\\mathrm{pH}$ 变化及复原所需物质时',
        steps: [
          '首先看阳极材料：若是活性金属（非 $\\mathrm{Pt、Au}$、石墨），优先金属本身失电子溶解；若是惰性电极，按阴离子放电顺序判断。',
          '阴极无论电极材料如何，均按阳离子放电顺序得电子；依据“析出什么补什么”原则判断电解后复原需加入的物质。',
          '若出现电化学除杂、制备或双极膜电解，先追踪电子转移再核算各膜室离子进出与守恒。',
        ],
      },
      {
        title: '金属腐蚀快慢与防护方法辨析',
        trigger: '比较不同环境中金属腐蚀速率或判断防护措施正误时',
        steps: [
          '腐蚀速率排序：电解池阳极 $>$ 原电池负极 $>$ 化学腐蚀 $>$ 原电池正极（牺牲阳极保护） $>$ 电解池阴极（外加电流保护）。',
          '判定牺牲阳极法（原电池，被保护金属作正极，接更活泼金属）与外加电流法（电解池，被保护金属接电源负极作阴极）。',
        ],
      },
    ],
    pitfalls:
      '电解精炼铜或电镀时忘记阳极是活性金属本身失电子而非溶液中阴离子放电；析氢腐蚀与吸氧腐蚀条件混淆（弱酸性或中性、碱性环境以吸氧腐蚀为主）。',
  },
  {
    id: 'chem_struc_config',
    name: '原子核外电子排布（泡利/洪特规则）',
    grade: 2,
    book: '选择性必修2 物质结构与性质',
    chapter: '第一章 原子结构与性质',
    logicTrack: '物质结构与元素周期律',
    logicOrder: 4,
    prereqIds: ['chem_struc_period'],
    concepts:
      '基态原子核外电子排布遵循三大原理：能量最低原理（构造原理：$1\\mathrm{s}<2\\mathrm{s}<2\\mathrm{p}<3\\mathrm{s}<3\\mathrm{p}<4\\mathrm{s}<3\\mathrm{d}<4\\mathrm{p}$）、泡利不相容原理（同一轨道最多容纳 $2$ 个自旋方向相反的电子）和洪特规则（简并轨道先单独占据且自旋平行）。半满（$\\mathrm{d^5}$）和全满（$\\mathrm{d^{10}}$）特例常见于 $\\mathrm{Cr}$ 和 $\\mathrm{Cu}$。',
    formulas: [
      '$\\mathrm{Cr}$ 基态电子排布：$\\mathrm{[Ar]3d^54s^1}$（非 $\\mathrm{3d^44s^2}$）',
      '$\\mathrm{Cu}$ 基态电子排布：$\\mathrm{[Ar]3d^{10}4s^1}$（非 $\\mathrm{3d^94s^2}$）',
      '轨道数与最多容纳电子数：第 $n$ 层有 $n^2$ 个原子轨道，最多容纳 $2n^2$ 个电子',
    ],
    solvingMethods: [
      {
        title: '基态原子/过渡金属离子排布书写',
        trigger: '要求写 $1\\sim 36$ 号元素或其常见离子的电子排布式、价电子排布图时',
        steps: [
          '先按构造原理填充原子电子，遇到 $24$ 号 $\\mathrm{Cr}$、$29$ 号 $\\mathrm{Cu}$ 自动调整为半满/全满。',
          '过渡金属形成阳离子时，务必先失去最外层 $4\\mathrm{s}$ 电子，再失去 $3\\mathrm{d}$ 电子（如 $\\mathrm{Fe^{2+}: [Ar]3d^6}$）。',
          '画价电子排布图（轨道表示式）时确保简并轨道先单占同向自旋箭头，最后核对未成对电子数与自旋方向。',
        ],
      },
      {
        title: '轨道形状与电子云状态数判定',
        trigger: '问某原子核外有几种不同运动状态、不同能量电子或轨道形状时',
        steps: [
          '运动状态数 $=$ 总电子数（泡利原理决定没有两个电子运动状态完全相同）。',
          '不同能量电子种数 $=$ 所占据的能级种数（如 $\\mathrm{O}$ 占 $1\\mathrm{s、2s、2p}$，共 $3$ 种能量）。',
          '$\\mathrm{s}$ 轨道球形（$1$ 个），$\\mathrm{p}$ 轨道哑铃形（$3$ 个相互垂直），$\\mathrm{d}$ 轨道（$5$ 个）。',
        ],
      },
    ],
    pitfalls:
      '写 $\\mathrm{Fe^{3+}}$ 或 $\\mathrm{Cu^+}$ 电子排布式时错从 $3\\mathrm{d}$ 先失电子；把“能量不同的电子种数”与“运动状态不同的电子数”混为一谈。',
  },
  {
    id: 'chem_struc_ie',
    name: '第一电离能与电负性周期变化',
    grade: 2,
    book: '选择性必修2 物质结构与性质',
    chapter: '第一章 原子结构与性质',
    logicTrack: '物质结构与元素周期律',
    logicOrder: 5,
    prereqIds: ['chem_struc_config'],
    concepts:
      '第一电离能 $I_1$ 是气态电中性基态原子失去一个电子形成 $+1$ 价气态阳离子所需的最低能量；同周期从左到右总体增大，但第 $\\mathrm{II A}$ 族（全满 $\\mathrm{ns^2}$）$>\\mathrm{III A}$ 族、第 $\\mathrm{V A}$ 族（半满 $\\mathrm{np^3}$）$>\\mathrm{VI A}$ 族。电负性 $\\chi$ 衡量原子在化合物中吸引键合电子的能力，同周期递增、同主族递减（$\\mathrm{F}$ 最大）。',
    formulas: [
      '第一电离能定义：$\\mathrm{M(g)} \\longrightarrow \\mathrm{M^+(g)} + \\mathrm{e^-}\\quad \\Delta H = I_1 > 0$',
      '第二周期 $I_1$ 反常顺序：$\\mathrm{Li} < \\mathrm{B} < \\mathrm{Be} < \\mathrm{C} < \\mathrm{O} < \\mathrm{N} < \\mathrm{F} < \\mathrm{Ne}$',
    ],
    solvingMethods: [
      {
        title: '电离能突跃推断最外层电子数',
        trigger: '表格给出某元素逐级电离能 $I_1, I_2, I_3, I_4\\cdots$ 推断化合价或主族序数时',
        steps: [
          '横向计算相邻两级电离能的倍数比，找出剧烈增大（突跃）的位置。',
          '若在 $I_n$ 与 $I_{n+1}$ 之间发生突跃，说明最外层有 $n$ 个电子，常见最高正价为 $+n$ 价。',
        ],
      },
      {
        title: '电负性判别键型与元素极性',
        trigger: '用 $\\chi$ 比较元素金属性/非金属性、化学键离子性或共价键极性时',
        steps: [
          '电负性差值 $\\Delta\\chi > 1.7$ 通常为离子键（特例：$\\mathrm{HF}$ 仍为共价键），$\\Delta\\chi < 1.7$ 通常为共价键。',
          '成键两原子中 $\\chi$ 较大的一方显负电性（$\\delta^-$），在氧化还原或水解反应中可据此判断断键产物去向。',
        ],
      },
    ],
    pitfalls:
      '忘记第 $\\mathrm{II A/III A}$、$\\mathrm{V A/VI A}$ 族第一电离能的反常现象（如误判 $I_1(\\mathrm{O})>I_1(\\mathrm{N})$ 或 $I_1(\\mathrm{Al})>I_1(\\mathrm{Mg})$）；误以为电负性也存在类似的半满/全满反常（电负性基本无反常）。',
  },
  {
    id: 'chem_struc_cov',
    name: '共价键类型（σ/π键、键参数与极性）',
    grade: 2,
    book: '选择性必修2 物质结构与性质',
    chapter: '第二章 分子结构与性质',
    logicTrack: '物质结构与元素周期律',
    logicOrder: 6,
    prereqIds: ['chem_struc_bond', 'chem_struc_ie'],
    concepts:
      '共价键按原子轨道重叠方式分为 $\\sigma$ 键（头碰头，轴对称，可自由旋转，强度较大）和 $\\pi$ 键（肩并肩，镜面对称，不能旋转，较易断裂）。单键为 $1$ 个 $\\sigma$ 键，双键含 $1\\,\\sigma + 1\\,\\pi$，三键含 $1\\,\\sigma + 2\\,\\pi$。键长越短、键能越大，共价键越牢固，分子热稳定性越高。',
    formulas: [
      '多重键构成：单键 $= 1\\sigma$，双键 $= 1\\sigma + 1\\pi$，三键 $= 1\\sigma + 2\\pi$',
      '键能与稳定性：键长 $\\downarrow \\Rightarrow$ 键能 $\\uparrow \\Rightarrow$ 分子稳定性 $\\uparrow$',
    ],
    solvingMethods: [
      {
        title: '复杂分子/离子 $\\sigma$、$\\pi$ 键计数法',
        trigger: '求有机物、配合物或含氧酸根中的 $\\sigma$ 键与 $\\pi$ 键数目之比时',
        steps: [
          '展开所有隐藏的 $\\mathrm{C-H}$、$\\mathrm{O-H}$、$\\mathrm{N-H}$ 单键以及配位键（配位键本质是 $\\sigma$ 键）。',
          '数出“成键原子对总数”即为 $\\sigma$ 键总数（注意苯环/大 $\\pi$ 键先按单键数 $\\sigma$）。',
          '每个双键记 $1$ 个 $\\pi$ 键，每个三键记 $2$ 个 $\\pi$ 键，累计得 $\\pi$ 键数。',
        ],
      },
      {
        title: '分子极性与溶解性推断',
        trigger: '判断分子是极性还是非极性，或解释“相似相溶”及酸性强弱时',
        steps: [
          '先判断共价键极性，再结合空间构型看正负电荷中心是否重合（如 $\\mathrm{CO_2}$、$\\mathrm{CH_4}$、$\\mathrm{BF_3}$ 对称抵消为非极性分子）。',
          '利用吸电子诱导效应解释羧酸酸性（如 $\\mathrm{F_3CCOOH > Cl_3CCOOH > CH_3COOH}$）。',
        ],
      },
    ],
    pitfalls:
      '数 $\\sigma$ 键时漏掉与中心原子相连的配位键或结构简式中省略的 $\\mathrm{C-H}$ 键；用键能大小误解释分子晶体（如 $\\mathrm{H_2O}$ 与 $\\mathrm{H_2S}$）的熔沸点差异（熔沸点看分子间作用力）。',
  },
  {
    id: 'chem_struc_vsepr',
    name: 'VSEPR 模型与杂化轨道理论',
    grade: 2,
    book: '选择性必修2 物质结构与性质',
    chapter: '第二章 分子结构与性质',
    logicTrack: '物质结构与元素周期律',
    logicOrder: 7,
    prereqIds: ['chem_struc_cov'],
    concepts:
      '价层电子对互斥理论（VSEPR）通过中心原子的 $\\sigma$ 键电子对数与孤电子对数预测空间构型，并直接对应中心原子的杂化方式（$\\mathrm{sp}$ 直线、$\\mathrm{sp^2}$ 平面三角、$\\mathrm{sp^3}$ 四面体）。排斥力顺序为：孤对—孤对 $>$ 孤对—成键 $>$ 成键—成键，故孤电子对会压缩键角。',
    formulas: [
      '价层电子对数：$n = \\sigma\\text{ 键数} + \\text{孤电子对数}$',
      '孤电子对数计算：$l = \\frac{1}{2}(a - x\\cdot b)$（阳离子减电荷，阴离子加电荷）',
    ],
    solvingMethods: [
      {
        title: '三步锁定构型与杂化方式',
        trigger: '判断分子/离子（如 $\\mathrm{SO_2、NO_3^-、NH_4^+、SF_4、XeF_4}$）的空间构型、杂化方式时',
        steps: [
          '计算中心原子孤电子对数 $l = (a - xb \\mp \\text{电荷})/2$（$\\mathrm{O、S}$ 作配位原子时通常按 $b=2$，$\\mathrm{H、}$卤素按 $b=1$）。',
          '算价层电子对数 $n = x + l$：$n=2\\to\\mathrm{sp}$，$n=3\\to\\mathrm{sp^2}$，$n=4\\to\\mathrm{sp^3}$。',
          '将 VSEPR 模型中孤电子对“隐去”即得真实空间构型（如 $n=4, l=1$ 为三角锥形，$n=4, l=2$ 为 V 形）。',
        ],
      },
      {
        title: '键角大小四级比较法',
        trigger: '比较 2～4 种微粒键角大小时',
        steps: [
          '第一看杂化方式：$\\mathrm{sp}(180^\\circ) > \\mathrm{sp^2}(120^\\circ) > \\mathrm{sp^3}(109.5^\\circ)$。',
          '杂化相同时第二看孤电子对数：孤电子对越多，键角越小（如 $\\mathrm{CH_4} > \\mathrm{NH_3} > \\mathrm{H_2O}$）。',
          '孤对数也相同时第三看中心/配位原子电负性：中心原子 $\\chi$ 越大成键电子对越靠近中心、排斥越强，键角越大（如 $\\mathrm{NH_3 > PH_3}$）；配位原子 $\\chi$ 越大则反之（如 $\\mathrm{NH_3 > NF_3}$）。',
        ],
      },
    ],
    pitfalls:
      '混淆“VSEPR 模型名称”与“分子真实空间构型名称”（如 $\\mathrm{H_2O}$ 的 VSEPR 模型是四面体形，空间构型是 V 形）；忘记离子计算 $a$ 时要加上阴离子电荷或减去阳离子电荷。',
  },
  {
    id: 'chem_struc_imf',
    name: '配合物、氢键与范德华力',
    grade: 2,
    book: '选择性必修2 物质结构与性质',
    chapter: '第二章 分子结构与性质',
    logicTrack: '物质结构与元素周期律',
    logicOrder: 8,
    prereqIds: ['chem_struc_vsepr'],
    concepts:
      '配位键是由提供孤电子对的配体（如 $\\mathrm{NH_3、H_2O、CN^-、CO}$）与具有空轨道的中心原子/离子（多为过渡金属）形成的特殊共价键。氢键（$\\mathrm{X-H\\cdots Y}$，$\\mathrm{X、Y}$ 为 $\\mathrm{N、O、F}$）属于比范德华力强、比化学键弱的静电作用，具有方向性和饱和性；分子间氢键显著升高熔沸点，分子内氢键则会降低熔沸点。',
    formulas: [
      '铜氨配合物示例：$\\mathrm{[Cu(NH_3)_4]SO_4}$（内界 $\\mathrm{[Cu(NH_3)_4]^{2+}}$，外界 $\\mathrm{SO_4^{2-}}$，配位数 $4$）',
      '典型作用力强度：共价键 $>$ 氢键 $>$ 范德华力',
    ],
    solvingMethods: [
      {
        title: '配合物组成解析与配位原子选择',
        trigger: '分析配合物内外界、配位数、$\\sigma$ 键数或判断哪个原子作配位原子时',
        steps: [
          '方括号内为内界（在水中基本不解离），括号外为外界离子（可用 $\\mathrm{AgNO_3}$ 等检验游离 $\\mathrm{Cl^-}$ 数推内外界）。',
          '数配合物中 $\\sigma$ 键时，切记把配位键个数也计入其中（如 $\\mathrm{[Cu(NH_3)_4]^{2+}}$ 含 $4 + 4\\times 3 = 16$ 个 $\\sigma$ 键）。',
          '同一配体含多个可配位原子（如 $\\mathrm{CO}$ 中的 $\\mathrm{C}$ 与 $\\mathrm{O}$）时，电负性较小者更易给出孤电子对作配位原子。',
        ],
      },
      {
        title: '熔沸点与溶解度异常解释',
        trigger: '解释 $\\mathrm{HF、H_2O、NH_3}$ 沸点反常或邻/对羟基苯甲醛熔沸点差异时',
        steps: [
          '首先判断是否存在 $\\mathrm{N-H、O-H、F-H}$ 键，区分“分子间氢键”（升高熔沸点、增大水溶性）与“分子内氢键”（降低熔沸点）。',
          '无氢键时比较组成结构相似分子的相对分子质量（范德华力随相对分子质量增大而增强）。',
        ],
      },
    ],
    pitfalls:
      '误把氢键当作化学键（氢键不影响分子的热稳定性，只影响熔沸点与溶解度）；数配合物 $\\sigma$ 键时漏算金属离子与配体间的配位键。',
  },
  {
    id: 'chem_struc_crystal',
    name: '四种晶体比较与晶胞均摊密度计算',
    grade: 2,
    book: '选择性必修2 物质结构与性质',
    chapter: '第三章 晶体结构与性质',
    logicTrack: '物质结构与元素周期律',
    logicOrder: 9,
    prereqIds: ['chem_struc_imf', 'chem_mole_basic'],
    concepts:
      '四大晶体为共价晶体（金刚石、$\\mathrm{SiO_2、SiC}$，熔沸点极高）、离子晶体（$\\mathrm{NaCl、CsCl}$）、金属晶体和分子晶体（干冰、碘，熔沸点低）。晶胞是晶体中最小重复单元，立方晶胞用均摊法计算微粒数并结合晶胞边长 $a$ 求出晶体密度 $\\rho$。',
    formulas: [
      '立方晶胞均摊权重：顶点 $\\frac{1}{8}$，棱心 $\\frac{1}{4}$，面心 $\\frac{1}{2}$，体内 $1$',
      '晶体密度核心公式：$\\rho = \\frac{Z\\cdot M}{N_A\\cdot a^3}$（若 $a$ 单位为 $\\mathrm{pm}$，分母乘 $10^{-30}\\,\\mathrm{cm^3}$；若为 $\\mathrm{nm}$，乘 $10^{-21}\\,\\mathrm{cm^3}$）',
      '面心立方（FCC）原子接触关系：$4r = \\sqrt{2}a$；体心立方（BCC）：$4r = \\sqrt{3}a$',
    ],
    solvingMethods: [
      {
        title: '“均摊→化学式→密度”晶胞三连算',
        trigger: '给出晶胞结构图、参数 $a$（$\\mathrm{pm}$ 或 $\\mathrm{nm}$）及 $N_A$，求化学式或密度 $\\rho$ 时',
        steps: [
          '逐一按“顶 $\\frac{1}{8}$、棱 $\\frac{1}{4}$、面 $\\frac{1}{2}$、体 $1$”算出单个晶胞内每种粒子的净个数，最简整数比即化学式。',
          '确定 $1$ 个晶胞含多少个化学式单元 $Z$，计算总摩尔质量 $Z\\cdot M$（单位 $\\mathrm{g\\cdot mol^{-1}}$）。',
          '统一长度单位为 $\\mathrm{cm}$（$1\\,\\mathrm{nm}=10^{-7}\\,\\mathrm{cm}$，$1\\,\\mathrm{pm}=10^{-10}\\,\\mathrm{cm}$），代入 $\\rho = \\frac{Z\\cdot M}{N_A\\cdot V_{\\text{晶胞}}}$。',
        ],
      },
      {
        title: '晶体类型与配位数/分数坐标判别',
        trigger: '比较不同晶体熔点高低，或读出晶胞中原子分数坐标与配位数时',
        steps: [
          '熔点排序通常为：共价晶体 $>$ 离子晶体 $>$ 分子晶体（金属晶体跨度大，如 $\\mathrm{W}$ 极高、$\\mathrm{Hg}$ 常温液态）。',
          '配位数要跨越相邻晶胞统计等距最近邻的异种（或同种）粒子数（如 $\\mathrm{NaCl}$ 配位数 $6$，$\\mathrm{CsCl}$ 为 $8$，金刚石为 $4$）。',
        ],
      },
    ],
    pitfalls:
      '密度计算时 $\\mathrm{pm}$ 与 $\\mathrm{cm}$ 的换算指数写错（$1\\,\\mathrm{pm}^3 = 10^{-30}\\,\\mathrm{cm}^3$ 而非 $10^{-10}$）；误以为 $\\mathrm{SiO_2}$ 晶体存在单个分子（它是共价晶体）。',
  },
  {
    id: 'chem_org_spec',
    name: '有机物系统命名与质谱/红外/核磁共振',
    grade: 2,
    book: '选择性必修3 有机化学基础',
    chapter: '第一章 有机化合物的结构特点与研究方法',
    logicTrack: '有机化学基础与合成',
    logicOrder: 2,
    prereqIds: ['chem_org_basic'],
    concepts:
      '有机物系统命名遵循“选主链（含官能团且最长、支链最多）、编位号（官能团位号最小）、写名称（先简后繁、标清位号与数量）”。结构鉴定四大谱图：质谱（MS）最大质荷比确定相对分子质量 $M$；红外光谱（IR）识别官能团与化学键；核磁共振氢谱（$^1\\mathrm{H\\text{-}NMR}$）峰组数决定等效氢种数，峰面积比等于氢原子个数比。',
    formulas: [
      '不饱和度公式：$\\Omega = \\frac{2C + 2 + N - H - X}{2}$（氧原子不影响 $\\Omega$）',
      '质谱与核磁关系：最大 $m/z = M$；峰组数 $=$ 等效氢种数；峰面积比 $=$ 各组氢原子数比',
    ],
    solvingMethods: [
      {
        title: '四步谱图联立定结构',
        trigger: '给出元素质量分数、质谱 $m/z$、IR 吸收峰及 $^1\\mathrm{H\\text{-}NMR}$ 峰数/面积比推结构简式时',
        steps: [
          '由质谱最大质荷比与元素比例确定分子式，立刻计算不饱和度 $\\Omega$（$\\Omega\\ge 4$ 优先考虑苯环）。',
          '由红外光谱锁定关键官能团（如 $\\mathrm{O-H}$、$\\mathrm{C=O}$、$\\mathrm{C-O-C}$、苯环骨架等）。',
          '由核磁共振氢谱峰组数与面积比排除不对称结构，组合出唯一合理的结构简式并验算分子式。',
        ],
      },
      {
        title: '官能团优先与系统命名查错',
        trigger: '判断有机物 IUPAC 命名正误或规范命名烯/炔/醇/醛/羧酸时',
        steps: [
          '烯烃、炔烃、醇、醛、酸命名必须包含相应官能团碳原子且令官能团位号最小（醛基、羧基碳常作 $1$ 号）。',
          '苯的同系物及多官能团芳香化合物按母体优先级确定主官能团（羧酸 $>$ 酯 $>$ 醛 $>$ 酮 $>$ 醇 $>$ 酚 $>$ 烯/炔 $>$ 卤代烃）。',
        ],
      },
    ],
    pitfalls:
      '系统命名中忽视“选含官能团的最长链”或编号未使官能团位号最小（如写成 $3$-丁烯而应为 $1$-丁烯）；忽略对称轴导致等效氢数目数错。',
  },
  {
    id: 'chem_org_isomer',
    name: '同分异构体书写与数数技巧',
    grade: 2,
    book: '选择性必修3 有机化学基础',
    chapter: '第一章 有机化合物的结构特点与研究方法',
    logicTrack: '有机化学基础与合成',
    logicOrder: 3,
    prereqIds: ['chem_org_spec'],
    concepts:
      '同分异构体包括碳链异构、位置异构、官能团异构以及顺反异构（双键两端碳各连两个不同基团）和手性碳原子（连有 $4$ 个不同原子或基团的饱和碳，产生对映异构）。江苏高考常设限定条件（如含苯环、能发生银镜反应、能与 $\\mathrm{FeCl_3}$ 显色、核磁共振氢谱有几组峰）考查同分异构体数目与书写。',
    formulas: [
      '常见烷基异构数：$-\\mathrm{C_3H_7}$（$2$ 种），$-\\mathrm{C_4H_9}$（$4$ 种），$-\\mathrm{C_5H_{11}}$（$8$ 种）',
      '典型官能团异构：醇 $\\leftrightarrow$ 醚；醛 $\\leftrightarrow$ 酮；羧酸 $\\leftrightarrow$ 酯；烯烃 $\\leftrightarrow$ 环烷烃',
    ],
    solvingMethods: [
      {
        title: '“拆分碎片→定苯环→排位置”组合法',
        trigger: '求限定条件下的芳香族同分异构体数目或写出满足对称性要求的结构时',
        steps: [
          '从分子式中扣去苯环和题目明确要求的官能团，算出剩余碳、氢、氧、不饱和度，组装成候选取代基组合。',
          '按“一元取代（$1$ 种）→二元取代（邻/间/对 $3$ 种）→三元取代（$3$ 同 $3$ 种、$2$ 同 $1$ 异 $6$ 种、$3$ 异 $10$ 种）”有序排列。',
          '若题干限定核磁共振氢谱峰数，优先检查对称轴（对位二取代、$1,3,5$-三取代、对称支链）。',
        ],
      },
      {
        title: '基元法与等效氢替代法',
        trigger: '求单取代或多取代烷烃/芳香烃异构体数目，或判定手性碳时',
        steps: [
          '把结构拆成“官能团 $+$ 烷基”，直接套用 $-\\mathrm{C_3H_7}(2)$、$-\\mathrm{C_4H_9}(4)$、$-\\mathrm{C_5H_{11}}(8)$ 快速计数。',
          '二取代用“定一移一法”避免重复；判定手性碳时逐个核查所有 $\\mathrm{sp^3}$ 杂化碳原子（$\\mathrm{-CH_3、-CH_2-}$ 直接排除）。',
        ],
      },
    ],
    pitfalls:
      '漏掉甲酸酯（$\\mathrm{HCOOR}$）既能发生银镜反应又能水解的双重属性；判定手性碳时误将双键碳（$\\mathrm{sp^2}$）算入手性碳；芳香三取代漏数情况。',
  },
  {
    id: 'chem_org_hc',
    name: '烷、烯、炔与芳香烃性质',
    grade: 2,
    book: '选择性必修3 有机化学基础',
    chapter: '第二章 烃',
    logicTrack: '有机化学基础与合成',
    logicOrder: 4,
    prereqIds: ['chem_org_isomer'],
    concepts:
      '烷烃以光照自由基取代为特征；烯烃、炔烃含不饱和键，易发生加成（$\\mathrm{H_2、Br_2、HX、H_2O}$）、加聚和被酸性 $\\mathrm{KMnO_4}$ 氧化（烯烃断键、端炔生成 $\\mathrm{CO_2}$）；苯及苯的同系物含大 $\\pi$ 键，易取代、难加成（苯不使酸性 $\\mathrm{KMnO_4}$ 褪色，但含 $\\alpha\\text{-H}$ 的苯的同系物可被氧化为苯甲酸）。',
    formulas: [
      '不对称烯烃加成（马氏规则）：$\\mathrm{CH_3CH=CH_2} + \\mathrm{HBr} \\longrightarrow \\mathrm{CH_3CHBrCH_3}$',
      '甲苯氧化：$\\mathrm{C_6H_5CH_3} \\xrightarrow{\\mathrm{KMnO_4(H^+)}} \\mathrm{C_6H_5COOH}$',
      '苯的硝化：$\\mathrm{C_6H_6} + \\mathrm{HNO_3} \\xrightarrow[\\Delta]{\\text{浓}\\mathrm{H_2SO_4}} \\mathrm{C_6H_5NO_2} + \\mathrm{H_2O}$',
    ],
    solvingMethods: [
      {
        title: '分子共线、共面原子数判定',
        trigger: '判断含苯环、双键、三键、甲基的复杂烃分子中最多/一定共面或共线原子数时',
        steps: [
          '牢记四大基本母体：甲烷正四面体（最多 $3$ 原子共面）、乙烯平面（$6$ 共面）、乙炔直线（$4$ 共线）、苯平面（$12$ 共面）。',
          '抓住“单键可自由旋转，双键、三键、苯环刚性不可转”原则，旋转单键使各平面尽可能重合以求“最多共面”。',
        ],
      },
      {
        title: '烃类鉴别与除杂方案设计',
        trigger: '鉴别或除去烷/烯/炔/苯混合物中的杂质时',
        steps: [
          '鉴别优先用溴水或酸性 $\\mathrm{KMnO_4}$ 溶液（区分饱和与不饱和），注意苯能萃取溴水导致上层橙红、下层无色（物理褪色，非反应）。',
          '除杂（如除去乙烷中乙烯）只能用溴水洗气，切忌用酸性 $\\mathrm{KMnO_4}$ 溶液（会生成 $\\mathrm{CO_2}$ 引入新杂质）。',
        ],
      },
    ],
    pitfalls:
      '误认为叔丁基苯（苯环直接相连的碳上无 $\\alpha\\text{-H}$）也能被酸性 $\\mathrm{KMnO_4}$ 氧化成苯甲酸；混淆溴水与液溴在苯的取代和萃取中的不同现象。',
  },
  {
    id: 'chem_org_hal_alc',
    name: '卤代烃、醇与酚的性质',
    grade: 2,
    book: '选择性必修3 有机化学基础',
    chapter: '第三章 烃的衍生物',
    logicTrack: '有机化学基础与合成',
    logicOrder: 5,
    prereqIds: ['chem_org_hc'],
    concepts:
      '卤代烃在 $\\mathrm{NaOH}$ 水溶液中水解（取代）生成醇，在 $\\mathrm{NaOH}$ 醇溶液中消去生成烯烃（须有 $\\beta\\text{-H}$）。醇的催化氧化取决于 $\\alpha\\text{-H}$ 数目（伯醇→醛、仲醇→酮、叔醇不反应），浓硫酸 $170^\\circ\\mathrm{C}$ 消去成烯、$140^\\circ\\mathrm{C}$ 成醚。苯酚因苯环影响显弱酸性（弱于碳酸、强于 $\\mathrm{HCO_3^-}$），易发生邻对位溴代，遇 $\\mathrm{FeCl_3}$ 显紫色。',
    formulas: [
      '卤代烃水解与消去对比：$\\mathrm{RCH_2CH_2X} \\xrightarrow[\\Delta]{\\mathrm{NaOH/H_2O}} \\mathrm{RCH_2CH_2OH}$；$\\mathrm{RCH_2CH_2X} \\xrightarrow[\\Delta]{\\mathrm{NaOH/C_2H_5OH}} \\mathrm{RCH=CH_2} + \\mathrm{NaX} + \\mathrm{H_2O}$',
      '醇催化氧化：$2\\mathrm{RCH_2OH} + \\mathrm{O_2} \\xrightarrow[\\Delta]{\\mathrm{Cu/Ag}} 2\\mathrm{RCHO} + 2\\mathrm{H_2O}$',
      '苯酚钠通 $\\mathrm{CO_2}$（无论过量否均生成 $\\mathrm{NaHCO_3}$）：$\\mathrm{C_6H_5ONa} + \\mathrm{CO_2} + \\mathrm{H_2O} \\longrightarrow \\mathrm{C_6H_5OH} + \\mathrm{NaHCO_3}$',
    ],
    solvingMethods: [
      {
        title: '卤代烃消去 vs 醇消去条件核对',
        trigger: '有机合成中需要引入碳碳双键或判断能否发生消去反应时',
        steps: [
          '核对结构条件：与 $-\\mathrm{X}$ 或 $-\\mathrm{OH}$ 相连碳（$\\alpha\\text{-C}$）的相邻碳（$\\beta\\text{-C}$）上必须至少有 $1$ 个氢原子。',
          '核对反应条件：卤代烃消去用 $\\mathrm{NaOH}$ 醇溶液加热；醇消去用浓 $\\mathrm{H_2SO_4}$ 加热至 $170^\\circ\\mathrm{C}$。',
          '检验卤代烃中卤素原子：必须先加 $\\mathrm{NaOH}$ 水溶液加热水解，再加足量稀 $\\mathrm{HNO_3}$ 酸化，最后滴加 $\\mathrm{AgNO_3}$ 溶液观察沉淀颜色。',
        ],
      },
      {
        title: '酸性比较与酚羟基/醇羟基区分',
        trigger: '比较含 $-\\mathrm{COOH}$、酚 $-\\mathrm{OH}$、醇 $-\\mathrm{OH}$ 的有机物消耗 $\\mathrm{Na、NaOH、Na_2CO_3、NaHCO_3}$ 的量时',
        steps: [
          '记忆酸性阶梯：$-\\mathrm{COOH} > \\mathrm{H_2CO_3} > \\text{酚}-\\mathrm{OH} > \\mathrm{HCO_3^-} > \\mathrm{H_2O} > \\text{醇}-\\mathrm{OH}$。',
          '消耗试剂能力：$\\mathrm{Na}$（三者全反应）；$\\mathrm{NaOH、Na_2CO_3}$（羧基与酚羟基）；$\\mathrm{NaHCO_3}$（仅羧基反应并放 $\\mathrm{CO_2}$）。',
        ],
      },
    ],
    pitfalls:
      '检验卤代烃卤素原子时忘记先用稀 $\\mathrm{HNO_3}$ 中和过量 $\\mathrm{NaOH}$，导致产生 $\\mathrm{Ag_2O}$ 暗褐色沉淀干扰判断；苯酚与 $\\mathrm{Na_2CO_3}$ 反应误写生成 $\\mathrm{CO_2}$。',
  },
  {
    id: 'chem_org_ald_acid',
    name: '醛、酮、羧酸与酯的转化',
    grade: 2,
    book: '选择性必修3 有机化学基础',
    chapter: '第三章 烃的衍生物',
    logicTrack: '有机化学基础与合成',
    logicOrder: 6,
    prereqIds: ['chem_org_hal_alc'],
    concepts:
      '醛基（$-\\mathrm{CHO}$）既有氧化性（加 $\\mathrm{H_2}$ 还原为伯醇），又有强还原性（与银氨溶液、新制 $\\mathrm{Cu(OH)_2}$ 碱性悬浊液反应）；酮基（$\\mathrm{>C=O}$）可加氢为仲醇但无弱氧化反应。羧酸与醇在浓 $\\mathrm{H_2SO_4}$ 加热下酯化（酸脱羟基醇脱氢），酯在酸性下可逆水解、在碱性下彻底水解。',
    formulas: [
      '银镜反应：$\\mathrm{RCHO} + 2\\mathrm{[Ag(NH_3)_2]OH} \\xrightarrow{\\Delta} \\mathrm{RCOONH_4} + 2\\mathrm{Ag}\\downarrow + 3\\mathrm{NH_3} + \\mathrm{H_2O}$',
      '新制氢氧化铜反应：$\\mathrm{RCHO} + 2\\mathrm{Cu(OH)_2} + \\mathrm{NaOH} \\xrightarrow{\\Delta} \\mathrm{RCOONa} + \\mathrm{Cu_2O}\\downarrow + 3\\mathrm{H_2O}$',
      '酯化与碱性水解：$\\mathrm{RCOOH} + \\mathrm{R\'OH} \\xrightleftharpoons[\\Delta]{\\text{浓}\\mathrm{H_2SO_4}} \\mathrm{RCOOR\'} + \\mathrm{H_2O}$',
    ],
    solvingMethods: [
      {
        title: '“醛基定量 + 酚酯耗碱”计算法',
        trigger: '计算 $1\\,\\mathrm{mol}$ 复杂多官能团有机物耗 $\\mathrm{Ag/Cu_2O}$ 或耗 $\\mathrm{NaOH}$ 物质的量时',
        steps: [
          '醛基定量：$1\\,\\mathrm{mol}\\,-\\mathrm{CHO} \\to 2\\,\\mathrm{mol}\\,\\mathrm{Ag}$ 或 $1\\,\\mathrm{mol}\\,\\mathrm{Cu_2O}$（注意甲醛 $\\mathrm{HCHO}$ 相当于 $2$ 个醛基，生成 $4\\,\\mathrm{mol}\\,\\mathrm{Ag}$）。',
          '耗 $\\mathrm{NaOH}$ 统计：一般羧基 $1$、酚羟基 $1$、普通酯基 $1$，而**酚酯（$\\mathrm{-COOAr}$）水解产生羧基和酚羟基，耗 $2\\,\\mathrm{mol}\\,\\mathrm{NaOH}$**；卤原子连苯环水解一般需高压，非酚卤代烃水解耗 $1\\,\\mathrm{mol}\\,\\mathrm{NaOH}$。',
        ],
      },
      {
        title: '同时含双键与醛基的检验顺序',
        trigger: '设计实验检验烯醛（如 $\\mathrm{CH_2=CHCHO}$）中的双键和醛基时',
        steps: [
          '必须先检验醛基（用银氨溶液或新制 $\\mathrm{Cu(OH)_2}$ 碱性悬浊液，它们不氧化碳碳双键）。',
          '将反应后的碱性滤液加酸酸化，再滴加溴水（避免溴与 $\\mathrm{OH^-}$ 反应）检验碳碳双键。',
        ],
      },
    ],
    pitfalls:
      '忽视甲酸（$\\mathrm{HCOOH}$）、甲酸酯（$\\mathrm{HCOOR}$）和葡萄糖都含“隐藏醛基”也能发生银镜反应；计算酚酯（如乙酸苯酯）与 $\\mathrm{NaOH}$ 反应时漏算生成的苯酚继续消耗的 $1\\,\\mathrm{mol}\\,\\mathrm{NaOH}$。',
  },
  {
    id: 'chem_org_synth',
    name: '有机合成路线设计与高分子单体判断',
    grade: 2,
    book: '选择性必修3 有机化学基础',
    chapter: '第四章 生物大分子 & 第五章 合成高分子',
    logicTrack: '有机化学基础与合成',
    logicOrder: 7,
    prereqIds: ['chem_org_ald_acid'],
    concepts:
      '有机合成核心在于碳骨架构建（增长：羟醛缩合、格氏/格林尼亚反应、取代接链、Diels-Alder 环加成；缩短：烯烃臭氧化/氧化断键、脱羧）与官能团引入/保护（如酚羟基、醛基、氨基先保护防氧化后再脱保护）。高分子分为加聚产物（主链全碳，双键/共轭二烯加成）和缩聚产物（主链含酯基、酰胺键等，伴随小分子脱出）。',
    formulas: [
      '典型加聚通式：$n\\mathrm{CH_2=CHX} \\xrightarrow{\\text{催化剂}} \\mathrm{-[CH_2-CHX]-}_n$',
      '典型缩聚通式：$n\\mathrm{HO-R-COOH} \\xrightarrow{\\text{催化剂}} \\mathrm{H-[O-R-CO]-}_n\\mathrm{OH} + (n-1)\\mathrm{H_2O}$',
    ],
    solvingMethods: [
      {
        title: '“逆合成分析”设计路线',
        trigger: '江苏高考大题要求以指定原料设计 3～5 步合成流程图时',
        steps: [
          '对比原料与目标产物，数清碳原子数目变化（增长/缩短/成环）并标记所有官能团位置。',
          '从目标产物出发逆推一步或两步（逆向断酯键/酰胺键/双键，或由题干陌生信息反应逆推前体）。',
          '核查每一步是否出现副反应（如先氧化甲基成羧基还是先硝化、是否需要保护酚羟基/醛基），写全每一步试剂与反应条件。',
        ],
      },
      {
        title: '“断键补价”秒找高分子单体',
        trigger: '给出高聚物结构简式反推其聚合类型和所有单体时',
        steps: [
          '加聚产物（链节主链只含碳）：按“凡双键四个碳（单变双、双变单）、无双键两个碳”规律从端头断键。',
          '缩聚产物（链节主链含 $-\\mathrm{COO}-$ 或 $-\\mathrm{CONH}-$）：在酯基/酰胺键的 $\\mathrm{C-O}$ 或 $\\mathrm{C-N}$ 处断开，羰基碳补 $-\\mathrm{OH}$，氧/氮补 $-\\mathrm{H}$。',
        ],
      },
    ],
    pitfalls:
      '合成路线中忘记反应先后顺序导致目标基团被氧化或发生副反应（如合成对硝基苯甲酸应先硝化甲苯再氧化甲基）；写缩聚反应方程式时漏写端基或漏掉小分子 $(n-1)\\mathrm{H_2O}$。',
  },
  {
    id: 'chem_exp_synth',
    name: '化学实验综合（仪器/除杂干燥/物质检验与定量）',
    grade: 2,
    book: '选择性必修3 有机化学基础',
    chapter: '综合实验与探究专题',
    logicTrack: '化学实验与探究',
    logicOrder: 2,
    prereqIds: ['chem_exp_titr', 'chem_org_hal_alc', 'chem_redox_balance'],
    concepts:
      '江苏高考化学实验综合题常围绕物质制备（无机配合物/晶体或有机蒸馏合成）、气体净化与尾气吸收、装置评价及定量纯度测定展开。典型流程遵循“发生装置→除杂装置→干燥装置→主反应装置→防倒吸/防潮保护→尾气处理装置”。',
    formulas: [
      '氧化还原返滴定关系（以 $\\mathrm{KMnO_4}$ 测 $\\mathrm{Fe^{2+}}$ 为例）：$\\mathrm{MnO_4^-} + 5\\mathrm{Fe^{2+}} + 8\\mathrm{H^+} = \\mathrm{Mn^{2+}} + 5\\mathrm{Fe^{3+}} + 4\\mathrm{H_2O}$',
      '样品纯度计算：$\\omega = \\frac{n_{\\text{目标}}\\cdot M_{\\text{目标}}}{m_{\\text{样品}}}\\times 100\\%$',
    ],
    solvingMethods: [
      {
        title: '制备实验流程与装置功能排查',
        trigger: '排序实验装置连接顺序、说明某装置作用或排查错误时',
        steps: [
          '气体净化必须“先除杂、后干燥”（避免从水溶液除杂时重新带入水蒸气）；有冷凝回流需求的有机合成选用球形冷凝管，蒸馏收集选用直形冷凝管。',
          '防倒吸装置（安全瓶、倒置漏斗、干燥管）用于易溶于水气体（$\\mathrm{HCl、NH_3}$）的吸收；易水解/易潮解产物末端须接无水 $\\mathrm{CaCl_2}$ 或碱石灰干燥管隔绝空气水蒸气。',
          '实验前必须进行气密性检验；加热易被空气氧化的物质前须先通惰性气体排尽装置内空气。',
        ],
      },
      {
        title: '定量测定与实验规范简答模板',
        trigger: '计算样品纯度/结晶水数目，或回答“如何洗涤沉淀”“如何判断沉淀洗净”时',
        steps: [
          '沉淀洗涤规范：沿玻璃棒向过滤器中加蒸馏水至浸没沉淀，待水自然流下后重复操作 $2\\sim 3$ 次（易溶沉淀改用冰水、酒精或饱和溶液以减少溶解损失）。',
          '检验洗净规范：取最后一次洗涤液少许于试管中，滴加相应检验试剂（如检验 $\\mathrm{SO_4^{2-}}$ 先加稀盐酸再加 $\\mathrm{BaCl_2}$），若无沉淀/显色则已洗净。',
          '纯度计算从滴定消耗量或称量差值出发，通过关系式/电子守恒回溯到取样体积分数，务必核对是否需要乘以“定容体积/移取体积”的稀释倍数。',
        ],
      },
    ],
    pitfalls:
      '蒸馏实验中误用球形冷凝管或温度计水银球插进液面以下（应置于支管口处）；计算样品纯度时忘记将移取液（如 $25.00\\,\\mathrm{mL}$）换算回原定容容量瓶（如 $250\\,\\mathrm{mL}$）。',
  },
];
