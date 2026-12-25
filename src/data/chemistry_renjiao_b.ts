import type { KpSeed } from './seedTypes';

export const CHEMISTRY_RENJIAO_B_SEEDS: KpSeed[] = [
  // 必修第一册
  {
    id: 'chem_class_colloid',
    name: '物质的分类与胶体性质',
    grade: 1,
    book: '必修第一册',
    chapter: '第一章 物质及其变化',
    logicTrack: '化学计量、离子与氧化还原',
    logicOrder: 1,
    prereqIds: [],
    concepts: '掌握树状分类法与交叉分类法，区分酸性氧化物、碱性氧化物与两性氧化物；理解分散系按分散质粒子直径的分类，掌握胶体的丁达尔效应、聚沉及氢氧化铁胶体的制备方法。',
    formulas: [
      '胶体粒子直径：$1\\,\\mathrm{nm} < d < 100\\,\\mathrm{nm}$',
      '制氢氧化铁胶体：$\\mathrm{FeCl_3} + 3\\mathrm{H_2O} \\xrightarrow{\\triangle} \\mathrm{Fe(OH)_3}$ (胶体) $+ 3\\mathrm{HCl}$',
    ],
    solvingMethods: [
      {
        title: '分散系与丁达尔效应辨析法',
        trigger: '判断溶液、胶体、浊液或解释光束通路现象',
        steps: [
          '先看分散质粒子直径：小于 $1\\,\\mathrm{nm}$ 为溶液，介于 $1\\sim 100\\,\\mathrm{nm}$ 为胶体，大于 $100\\,\\mathrm{nm}$ 为浊液',
          '区分胶体本质特征（粒子直径）与鉴别现象（丁达尔效应）',
          '涉及制备 $\\mathrm{Fe(OH)_3}$ 胶体时，确认操作为向沸水中逐滴滴加饱和 $\\mathrm{FeCl_3}$ 溶液并煮沸至红褐色',
        ],
      },
      {
        title: '氧化物类别反例排除法',
        trigger: '判断酸性/碱性氧化物及金属/非金属氧化物的对应关系',
        steps: [
          '牢记反例：$\\mathrm{CO}$、$\\mathrm{NO}$ 为不成盐氧化物；$\\mathrm{Mn_2O_7}$ 为金属氧化物却属酸性氧化物',
          '$\\mathrm{Na_2O_2}$ 与酸反应除盐和水外还生成 $\\mathrm{O_2}$，不属于碱性氧化物',
          '碱性氧化物一定是金属氧化物，但金属氧化物不一定是碱性氧化物',
        ],
      },
    ],
    pitfalls: '误认为胶体带电（实际是胶粒吸附离子带电，胶体呈电中性），或在制备 $\\mathrm{Fe(OH)_3}$ 胶体时搅拌、加碱或写沉淀符号。',
  },
  {
    id: 'chem_ion_coexist',
    name: '电解质与离子反应/离子共存',
    grade: 1,
    book: '必修第一册',
    chapter: '第一章 物质及其变化',
    logicTrack: '化学计量、离子与氧化还原',
    logicOrder: 2,
    prereqIds: ['chem_class_colloid'],
    concepts: '区分电解质与非电解质、强电解质与弱电解质；掌握离子反应发生条件（生成沉淀、气体、难电离物质或发生氧化还原反应）及限定条件下的离子大量共存判断。',
    formulas: [
      '强酸强碱中和：$\\mathrm{H^+} + \\mathrm{OH^-} = \\mathrm{H_2O}$',
      '水的离子积（$25\\,^{\\circ}\\mathrm{C}$）：$c(\\mathrm{H^+})\\cdot c(\\mathrm{OH^-}) = 10^{-14}\\,\\mathrm{mol^2\\cdot L^{-2}}$',
    ],
    solvingMethods: [
      {
        title: '电解质身份判定三步法',
        trigger: '判断物质是否属于电解质或强/弱电解质',
        steps: [
          '先看是否为化合物：单质（如 $\\mathrm{Cu}$）和混合物（如盐酸）既非电解质也非非电解质',
          '再看自身能否电离：$\\mathrm{SO_2}$、$\\mathrm{CO_2}$、$\\mathrm{NH_3}$ 水溶液导电是因生成新电解质，它们本身是非电解质',
          '最后看是否完全电离：难溶盐如 $\\mathrm{BaSO_4}$、$\\mathrm{CaCO_3}$ 溶于水的部分完全电离，仍属强电解质',
        ],
      },
      {
        title: '离子共存限定条件筛查法',
        trigger: '题干给出无色透明、强酸/强碱、指示剂变色或与 $\\mathrm{Al}$ 反应产氢等条件',
        steps: [
          '先排颜色（如 $\\mathrm{Fe^{3+}}$ 黄、$\\mathrm{Fe^{2+}}$ 浅绿、$\\mathrm{Cu^{2+}}$ 蓝、$\\mathrm{MnO_4^-}$ 紫红）',
          '再定酸碱性（如使甲基橙变红为酸性，与 $\\mathrm{Al}$ 放 $\\mathrm{H_2}$ 可能是酸性或强碱性，注意排除 $\\mathrm{NO_3^-}$ 酸性条件）',
          '最后逐对检查复分解（沉淀/气体/弱电解质）、氧化还原（如 $\\mathrm{Fe^{3+}}$ 与 $\\mathrm{I^-}$、$\\mathrm{ClO^-}$ 与 $\\mathrm{Fe^{2+}}$）及双水解',
        ],
      },
    ],
    pitfalls: '忽略隐含条件如“无色”或“酸性下 $\\mathrm{NO_3^-}$ 强氧化性”，以及误把“能导电”等同于“电解质”或把难溶强电解质误判为弱电解质。',
  },
  {
    id: 'chem_ion_eq',
    name: '离子方程式书写与正误判断',
    grade: 1,
    book: '必修第一册',
    chapter: '第一章 物质及其变化',
    logicTrack: '化学计量、离子与氧化还原',
    logicOrder: 3,
    prereqIds: ['chem_ion_coexist'],
    concepts: '掌握离子方程式“写、拆、删、查”四步法则，熟练处理少量/过量型、连续反应型及氢氧化钡与硫酸氢钠等配比型离子方程式的正误判断。',
    formulas: [
      '电荷守恒：左边总电荷数 $=$ 右边总电荷数，即 $\\sum n_i z_i = \\sum n_j z_j$',
      '$\\mathrm{NaHCO_3}$ 与少量 $\\mathrm{Ca(OH)_2}$：$\\mathrm{Ca^{2+}} + 2\\mathrm{OH^-} + 2\\mathrm{HCO_3^-} = \\mathrm{CaCO_3\\downarrow} + \\mathrm{CO_3^{2-}} + 2\\mathrm{H_2O}$',
    ],
    solvingMethods: [
      {
        title: '“以少定多”配比书写模板',
        trigger: '出现“少量/过量/等物质的量/至中性/至沉淀完全”等限定词',
        steps: [
          '将“少量”一方化学计量数定为 $1$，保证其参与反应的离子按化学式比例完全消耗',
          '“过量”一方按需提供反应离子，不参加反应的离子直接删去',
          '检查是否遗漏副反应（如 $\\mathrm{Ba(OH)_2}$ 与 $\\mathrm{NaHSO_4}$ 至中性时 $\\mathrm{H^+}$ 与 $\\mathrm{OH^-}$ 须按 $1:1$ 完全反应）',
        ],
      },
      {
        title: '五查正误快速排雷法',
        trigger: '选择题判断离子方程式正误',
        steps: [
          '查客观事实（如 $\\mathrm{Fe}$ 与稀盐酸只生成 $\\mathrm{Fe^{2+}}$，非 $\\mathrm{Fe^{3+}}$）',
          '查拆分（弱酸弱碱、气体、沉淀、氧化物、单质、弱电解质不拆；澄清石灰水拆，石灰乳不拆）',
          '查原子与电荷守恒、查计量数比例（如 $\\mathrm{CuSO_4}$ 与 $\\mathrm{Ba(OH)_2}$ 须同时写沉淀反应）及反应符号',
        ],
      },
    ],
    pitfalls: '忽略反应物用量导致比例错配，或误拆 $\\mathrm{CH_3COOH}$、$\\mathrm{Ca(OH)_2}$ 悬浊液、$\\mathrm{HCO_3^-}$ 以及漏检电荷守恒。',
  },
  {
    id: 'chem_redox_rule',
    name: '氧化还原反应概念与规律',
    grade: 1,
    book: '必修第一册',
    chapter: '第一章 物质及其变化',
    logicTrack: '化学计量、离子与氧化还原',
    logicOrder: 4,
    prereqIds: ['chem_ion_eq'],
    concepts: '掌握化合价升降与电子转移本质，准确判断氧化剂、还原剂、氧化产物与还原产物；熟练应用强弱规律、价态规律、归中/歧化规律与先后规律。',
    formulas: [
      '口诀关系：升（化合价）$\\to$ 失（电子）$\\to$ 氧（被氧化/氧化产物）$\\to$ 还原剂',
      '氯气与碱歧化：$\\mathrm{Cl_2} + 2\\mathrm{OH^-} = \\mathrm{Cl^-} + \\mathrm{ClO^-} + \\mathrm{H_2O}$',
    ],
    solvingMethods: [
      {
        title: '双线桥标定电子转移法',
        trigger: '求反应转移电子数、识别氧化剂与还原剂或判断反应类型',
        steps: [
          '标出反应前后所有元素化合价，锁定发生升降的元素',
          '用箭头由反应物指向同种元素的生成物，标出“失/得 $a \\times b\\mathrm{e^-}$”',
          '特别核查歧化/归中反应遵循“只靠拢、不交叉”，转移电子数只算失电子总数或得电子总数之一',
        ],
      },
      {
        title: '氧化性/还原性强弱比较法',
        trigger: '比较多种微粒的氧化性或还原性顺序，或判断反应能否发生',
        steps: [
          '依据反应方程：氧化性 氧化剂 $>$ 氧化产物；还原性 还原剂 $>$ 还原产物',
          '依据先后顺序：同一种氧化剂遇到多种还原剂时，优先氧化还原性更强者（如 $\\mathrm{Cl_2}$ 先氧化 $\\mathrm{I^-}$ 再氧化 $\\mathrm{Fe^{2+}}$）',
          '依据元素周期律或条件差异（如反应所需条件越低、价态升高越高，通常氧化剂越强）',
        ],
      },
    ],
    pitfalls: '在归中/歧化反应中把得失电子数相加导致转移电子翻倍，或混淆“氧化剂/被氧化”与“氧化产物/还原产物”。',
  },
  {
    id: 'chem_redox_balance',
    name: '氧化还原方程式配平与守恒计算',
    grade: 1,
    book: '必修第一册',
    chapter: '第一章 物质及其变化',
    logicTrack: '化学计量、离子与氧化还原',
    logicOrder: 5,
    prereqIds: ['chem_redox_rule'],
    concepts: '掌握化合价升降法配平氧化还原方程式及缺项离子方程式补齐（介质决定 $\\mathrm{H^+}$/$\\mathrm{OH^-}$/$\\mathrm{H_2O}$），熟练运用电子守恒进行多步反应与滴定定量计算。',
    formulas: [
      '得失电子守恒：氧化剂 $\\sum n \\cdot \\Delta v_{\\downarrow} =$ 还原剂 $\\sum n \\cdot \\Delta v_{\\uparrow}$',
      '典型配平示例：$2\\mathrm{MnO_4^-} + 5\\mathrm{H_2O_2} + 6\\mathrm{H^+} = 2\\mathrm{Mn^{2+}} + 5\\mathrm{O_2\\uparrow} + 8\\mathrm{H_2O}$',
    ],
    solvingMethods: [
      {
        title: '五步配平与缺项补齐法',
        trigger: '工艺流程或实验题要求书写陌生氧化还原离子方程式',
        steps: [
          '标变价：找出氧化剂、还原剂及其对应产物中变价元素与升降价数',
          '求最小公倍数配平变价微粒化学计量数，确保电子守恒',
          '依据溶液酸碱性在缺项处补 $\\mathrm{H^+}$（酸性）或 $\\mathrm{OH^-}$（碱性）以配平电荷守恒',
          '最后在另一侧补 $\\mathrm{H_2O}$，并用 $\\mathrm{O}$、$\\mathrm{H}$ 原子数双重校验',
        ],
      },
      {
        title: '多步电子守恒“直通车”法',
        trigger: '经过多步氧化还原转化求最终用量、纯度或元素化合价',
        steps: [
          '只关注最初失电子微粒与最终得电子微粒，跳过中间反复转移环节',
          '列出总关系式：总失电子物质的量 $=$ 总得电子物质的量',
          '若存在空气中 $\\mathrm{O_2}$ 或酸中 $\\mathrm{H^+}$ 参与变价，务必一并计入得失电子端',
        ],
      },
    ],
    pitfalls: '在碱性溶液中错误补入 $\\mathrm{H^+}$、酸性溶液中错误补入 $\\mathrm{OH^-}$，或忘记部分变价元素同时充当介质酸根（如 $\\mathrm{HNO_3}$）。',
  },
  {
    id: 'chem_mole_basic',
    name: '物质的量、摩尔质量与气体摩尔体积',
    grade: 1,
    book: '必修第一册',
    chapter: '第二章 海水中的重要元素——钠和氯',
    logicTrack: '化学计量、离子与氧化还原',
    logicOrder: 6,
    prereqIds: ['chem_class_colloid'],
    concepts: '理解物质的量（$\\mathrm{mol}$）、阿伏加德罗常数 $N_{\\mathrm{A}}$、摩尔质量 $M$ 与气体摩尔体积 $V_{\\mathrm{m}}$ 的定义及相互换算，掌握理想气体推论（阿伏加德罗定律及其推论）。',
    formulas: [
      '核心换算：$n = \\dfrac{N}{N_{\\mathrm{A}}} = \\dfrac{m}{M} = \\dfrac{V}{V_{\\mathrm{m}}} = cV$',
      '理想气体状态方程：$pV = nRT$，标准状况 $V_{\\mathrm{m}} \\approx 22.4\\,\\mathrm{L\\cdot mol^{-1}}$',
    ],
    solvingMethods: [
      {
        title: '物质的量桥梁换算流',
        trigger: '质量、微粒数、气体体积、溶液浓度之间相互求解',
        steps: [
          '统一先把已知量折算成物质的量 $n$',
          '确认气体条件是否为标准状况（$0\\,^{\\circ}\\mathrm{C}$、$101\\,\\mathrm{kPa}$）及物质在该状态下是否为气体',
          '再从 $n$ 出发换算目标物理量并严格核对单位（$\\mathrm{g/mol}$、$\\mathrm{L/mol}$、$\\mathrm{mL}$ 与 $\\mathrm{L}$）',
        ],
      },
      {
        title: '阿伏加德罗定律比例推论法',
        trigger: '比较同温同压或同温同体积下两份气体的密度、质量、分子数或摩尔质量',
        steps: [
          '写出 $pV = nRT$ 与 $\\rho = \\dfrac{pM}{RT}$',
          '同温同压时：$\\dfrac{V_1}{V_2}=\\dfrac{n_1}{n_2}=\\dfrac{N_1}{N_2}$，$\\dfrac{\\rho_1}{\\rho_2}=\\dfrac{M_1}{M_2}$',
          '同温同体积时：$\\dfrac{p_1}{p_2}=\\dfrac{n_1}{n_2}$；若质量也相等，则 $\\dfrac{M_1}{M_2}=\\dfrac{n_2}{n_1}$',
        ],
      },
    ],
    pitfalls: '在非标准状况下套用 $22.4\\,\\mathrm{L\\cdot mol^{-1}}$，或对标况下非气态物质（如 $\\mathrm{H_2O}$、$\\mathrm{SO_3}$、$\\mathrm{CCl_4}$、$\\mathrm{HF}$、$\\mathrm{Br_2}$）误用气体摩尔体积。',
  },
  {
    id: 'chem_mole_na',
    name: '溶液配制与阿伏加德罗常数陷阱',
    grade: 1,
    book: '必修第一册',
    chapter: '第二章 海水中的重要元素——钠和氯',
    logicTrack: '化学计量、离子与氧化还原',
    logicOrder: 7,
    prereqIds: ['chem_mole_basic'],
    concepts: '掌握物质的量浓度与质量分数的换算、一定物质的量浓度溶液的配制步骤（计算、称量/量取、溶解、冷却、转移、洗涤、定容、摇匀）与误差分析；熟记 $N_{\\mathrm{A}}$ 高频命题陷阱。',
    formulas: [
      '浓度与质量分数换算：$c = \\dfrac{1000\\rho\\omega}{M}$（$\\rho$ 单位 $\\mathrm{g\\cdot cm^{-3}}$）',
      '稀释定律：$c_1 V_1 = c_2 V_2$',
    ],
    solvingMethods: [
      {
        title: '配制误差“$c=n/V$”归因法',
        trigger: '判断容量瓶操作失误对所配溶液浓度的影响',
        steps: [
          '所有误差统一归结到溶质物质的量 $n$ 与最终溶液体积 $V$ 的变化',
          '未洗涤烧杯和玻璃棒、转移洒出 $\\to n$ 偏小 $\\to c$ 偏低；容量瓶未干燥无影响',
          '俯视刻度线定容 $\\to V$ 偏小 $\\to c$ 偏高；仰视刻度线定容 $\\to V$ 偏大 $\\to c$ 偏低',
        ],
      },
      {
        title: '$N_{\\mathrm{A}}$ 高频陷阱六维核查法',
        trigger: '选择题判定含 $N_{\\mathrm{A}}$ 的表述正误',
        steps: [
          '查状态与条件（标况、非气态、未指明体积）',
          '查微粒组成与化学键（如 $\\mathrm{Na_2O_2}$ 含 $2\\mathrm{Na^+}$ 与 $1\\mathrm{O_2^{2-}}$，$\\mathrm{SiO_2}$ 含 $4$ 倍 $\\mathrm{Si-O}$ 键）',
          '查弱电解质电离、盐类水解、可逆反应（$2\\mathrm{NO_2}\\rightleftharpoons\\mathrm{N_2O_4}$、$\\mathrm{Cl_2}$ 与水）及反应不完全（如浓盐酸与 $\\mathrm{MnO_2}$）',
        ],
      },
    ],
    pitfalls: '忘记热溶液须冷却至室温再转移、选用容量瓶规格不当（如配 $480\\,\\mathrm{mL}$ 须按 $500\\,\\mathrm{mL}$ 计算），或忽视 $\\mathrm{FeCl_3}$ 溶液水解及 $\\mathrm{Cl_2}$ 溶于水的可逆性。',
  },
  {
    id: 'chem_elem_na',
    name: '钠与过氧化钠/碳酸钠与碳酸氢钠',
    grade: 1,
    book: '必修第一册',
    chapter: '第二章 海水中的重要元素——钠和氯',
    logicTrack: '元素化合物与工艺流程',
    logicOrder: 1,
    prereqIds: ['chem_redox_balance', 'chem_mole_na'],
    concepts: '掌握钠的强还原性及与水、氧气反应现象；理解过氧化钠与水、二氧化碳的歧化反应及增重规律；对比碳酸钠与碳酸氢钠的溶解度、热稳定性、碱性及相互转化，熟悉焰色试验。',
    formulas: [
      '过氧化钠与水/二氧化碳：$2\\mathrm{Na_2O_2} + 2\\mathrm{H_2O} = 4\\mathrm{NaOH} + \\mathrm{O_2\\uparrow}$，$2\\mathrm{Na_2O_2} + 2\\mathrm{CO_2} = 2\\mathrm{Na_2CO_3} + \\mathrm{O_2}$',
      '碳酸氢钠受热分解：$2\\mathrm{NaHCO_3} \\xrightarrow{\\triangle} \\mathrm{Na_2CO_3} + \\mathrm{CO_2\\uparrow} + \\mathrm{H_2O}$',
    ],
    solvingMethods: [
      {
        title: '$\\mathrm{Na_2O_2}$ 反应增重差量速算法',
        trigger: '定量计算 $\\mathrm{CO_2}$、$\\mathrm{H_2O}$ 或 $\\mathrm{CO}$、$\\mathrm{H_2}$ 燃烧产物通过足量 $\\mathrm{Na_2O_2}$ 的质量变化',
        steps: [
          '将反应等价拆分：固体增加的质量等于与 $\\mathrm{Na_2O_2}$ 等物质的量吸收的 $\\mathrm{CO}$ 或 $\\mathrm{H_2}$',
          '凡符合通式 $(\\mathrm{CO})_x(\\mathrm{H_2})_y$ 的有机物完全燃烧后通入足量 $\\mathrm{Na_2O_2}$，固体增重等于该有机物质量',
          '转移电子数关系：$1\\,\\mathrm{mol}\\,\\mathrm{Na_2O_2}$ 参与与 $\\mathrm{H_2O}/\\mathrm{CO_2}$ 反应时转移 $1\\,\\mathrm{mol}\\,\\mathrm{e^-}$，生成 $0.5\\,\\mathrm{mol}\\,\\mathrm{O_2}$',
        ],
      },
      {
        title: '$\\mathrm{Na_2CO_3}$ 与 $\\mathrm{NaHCO_3}$ 鉴别除杂法',
        trigger: '要求鉴别、除杂或分析滴加盐酸的产气曲线',
        steps: [
          '溶解度与热稳定性：常温下 $\\mathrm{Na_2CO_3} > \\mathrm{NaHCO_3}$，套管加热时小试管放 $\\mathrm{NaHCO_3}$',
          '鉴别溶液可用 $\\mathrm{CaCl_2}$ 或 $\\mathrm{BaCl_2}$（前者沉淀后者无），不用 $\\mathrm{Ca(OH)_2}$',
          '互滴法看现象：盐酸逐滴加入 $\\mathrm{Na_2CO_3}$ 溶液时先无气体后产气（两段消耗酸等量）；反滴立即产气',
        ],
      },
    ],
    pitfalls: '误把 $1\\,\\mathrm{mol}\\,\\mathrm{Na_2O_2}$ 与水反应转移电子写成 $2\\,\\mathrm{mol}$，或用澄清石灰水鉴别 $\\mathrm{Na_2CO_3}$ 和 $\\mathrm{NaHCO_3}$ 溶液，以及忘记钾的焰色试验需透过蓝色钴玻璃观察。',
  },
  {
    id: 'chem_elem_cl',
    name: '氯及其化合物（氯水/漂白粉/制备除杂）',
    grade: 1,
    book: '必修第一册',
    chapter: '第二章 海水中的重要元素——钠和氯',
    logicTrack: '元素化合物与工艺流程',
    logicOrder: 2,
    prereqIds: ['chem_elem_na'],
    concepts: '掌握氯气强氧化性及与金属、非金属、水、碱的反应；剖析新制氯水多重成分与性质；熟悉漂白粉有效成分与失效原理，掌握实验室制备氯气的发生、除杂、干燥、收集与尾气处理全流程。',
    formulas: [
      '实验室制氯气：$\\mathrm{MnO_2} + 4\\mathrm{HCl}$ (浓) $\\xrightarrow{\\triangle} \\mathrm{MnCl_2} + \\mathrm{Cl_2\\uparrow} + 2\\mathrm{H_2O}$',
      '制漂白粉：$2\\mathrm{Cl_2} + 2\\mathrm{Ca(OH)_2} = \\mathrm{CaCl_2} + \\mathrm{Ca(ClO)_2} + 2\\mathrm{H_2O}$',
    ],
    solvingMethods: [
      {
        title: '实验室制气净化装置四步串接法',
        trigger: '组装或评价 $\\mathrm{Cl_2}$ 制备实验装置及除杂干燥顺序',
        steps: [
          '发生装置：$\\mathrm{MnO_2}$ 与浓盐酸加热（若用 $\\mathrm{KMnO_4}$ 则不需加热）',
          '先除杂后干燥：先通过饱和食盐水除去 $\\mathrm{HCl}$，再通过浓硫酸除去水蒸气（顺序不可颠倒）',
          '收集与尾气：向上排空气法或排饱和食盐水法收集；用 $\\mathrm{NaOH}$ 溶液吸收尾气（不用澄清石灰水，因溶解度小）',
        ],
      },
      {
        title: '新制氯水与久置氯水成分拆解法',
        trigger: '判断氯水与指示剂、$\\mathrm{AgNO_3}$、$\\mathrm{NaHCO_3}$ 或 $\\mathrm{SO_2}$ 反应的现象',
        steps: [
          '新制氯水含“三分四离”（$\\mathrm{Cl_2}$、$\\mathrm{H_2O}$、$\\mathrm{HClO}$ 与 $\\mathrm{H^+}$、$\\mathrm{Cl^-}$、$\\mathrm{ClO^-}$、$\\mathrm{OH^-}$）',
          '遇紫色石蕊先变红（$\\mathrm{H^+}$）后褪色（$\\mathrm{HClO}$）；光照后 $\\mathrm{HClO}$ 分解，久置变为稀盐酸',
          '与等物质的量 $\\mathrm{SO_2}$ 混合通入品红时生成 $\\mathrm{H_2SO_4}$ 和 $\\mathrm{HCl}$，漂白性反而消失',
        ],
      },
    ],
    pitfalls: '忘记浓盐酸变稀后不再与 $\\mathrm{MnO_2}$ 反应导致氯气产量低于理论值，或把漂白粉失效反应中的 $\\mathrm{Ca(ClO)_2}$ 误写为氯水不需避光保存。',
  },
  {
    id: 'chem_elem_fe',
    name: '铁及其化合物（Fe²⁺/Fe³⁺转化与检验）',
    grade: 1,
    book: '必修第一册',
    chapter: '第三章 铁 金属材料',
    logicTrack: '元素化合物与工艺流程',
    logicOrder: 3,
    prereqIds: ['chem_elem_cl'],
    concepts: '掌握铁与水蒸气、酸、卤素单质反应规律；熟悉铁的氧化物与氢氧化物转化（特别是 $\\mathrm{Fe(OH)_2}$ 制备防氧化措施）；精通“铁三角”转化及 $\\mathrm{Fe^{2+}}$、$\\mathrm{Fe^{3+}}$ 的特征检验方法。',
    formulas: [
      '铁与水蒸气（高温）：$3\\mathrm{Fe} + 4\\mathrm{H_2O}(\\mathrm{g}) \\xrightarrow{\\triangle} \\mathrm{Fe_3O_4} + 4\\mathrm{H_2}$',
      '$\\mathrm{Fe(OH)_2}$ 被氧化：$4\\mathrm{Fe(OH)_2} + \\mathrm{O_2} + 2\\mathrm{H_2O} = 4\\mathrm{Fe(OH)_3}$',
    ],
    solvingMethods: [
      {
        title: '$\\mathrm{Fe^{2+}}/\\mathrm{Fe^{3+}}$ 混合体系检验法',
        trigger: '同时存在或需排除干扰地检验溶液中的 $\\mathrm{Fe^{2+}}$ 与 $\\mathrm{Fe^{3+}}$',
        steps: [
          '检 $\\mathrm{Fe^{3+}}$：滴加 $\\mathrm{KSCN}$ 溶液，变为血红色即存在',
          '检 $\\mathrm{Fe^{2+}}$（无 $\\mathrm{Fe^{3+}}$）：先加 $\\mathrm{KSCN}$ 无明显现象，再加氯水/双氧水变血红',
          '检 $\\mathrm{Fe^{2+}}$（共存 $\\mathrm{Fe^{3+}}$）：滴加铁氰化钾 $\\mathrm{K_3[Fe(CN)_6]}$ 产生蓝色沉淀，或滴加少量酸性 $\\mathrm{KMnO_4}$ 紫红褪色（须排除 $\\mathrm{Cl^-}$ 干扰）',
        ],
      },
      {
        title: '$\\mathrm{Fe(OH)_2}$ 白色沉淀防氧化设计法',
        trigger: '实验题要求较长时间看到白色 $\\mathrm{Fe(OH)_2}$ 沉淀',
        steps: [
          '排除溶解氧：蒸馏水煮沸并冷却，配制 $\\mathrm{NaOH}$ 与亚铁盐溶液',
          '隔绝空气：液面覆盖苯或煤油等密度小于水的有机层，将吸有 $\\mathrm{NaOH}$ 的长胶头滴管伸入液面下滴加',
          '或利用 $\\mathrm{Fe}$ 与稀酸反应产生的 $\\mathrm{H_2}$ 排尽装置空气后，关闭止水夹压入碱液',
        ],
      },
    ],
    pitfalls: '检验含 $\\mathrm{Fe^{3+}}$ 溶液中的 $\\mathrm{Fe^{2+}}$ 时误用“$\\mathrm{KSCN}+$ 氯水”，或在含 $\\mathrm{Cl^-}$ 的酸性溶液中用 $\\mathrm{KMnO_4}$ 褪色直接断言含 $\\mathrm{Fe^{2+}}$。',
  },
  {
    id: 'chem_elem_alcu',
    name: '铝、铜及化工除杂流程基础',
    grade: 1,
    book: '必修第一册',
    chapter: '第三章 铁 金属材料',
    logicTrack: '元素化合物与工艺流程',
    logicOrder: 4,
    prereqIds: ['chem_elem_fe'],
    concepts: '掌握铝、氧化铝与氢氧化铝的两性及与酸/强碱反应的定量关系；熟悉铜及其氧化物性质与湿法炼铜、刻蚀电路板原理；建立化工流程“预处理—浸出—调 $\\mathrm{pH}$ 除杂—分离提纯”基本思维。',
    formulas: [
      '铝与强碱：$2\\mathrm{Al} + 2\\mathrm{NaOH} + 6\\mathrm{H_2O} = 2\\mathrm{Na[Al(OH)_4]} + 3\\mathrm{H_2\\uparrow}$',
      '氧化铝与强碱：$\\mathrm{Al_2O_3} + 2\\mathrm{NaOH} + 3\\mathrm{H_2O} = 2\\mathrm{Na[Al(OH)_4]}$',
    ],
    solvingMethods: [
      {
        title: '两性分离与调 $\\mathrm{pH}$ 除杂模板',
        trigger: '流程题分离 $\\mathrm{Fe^{3+}}$、$\\mathrm{Al^{3+}}$、$\\mathrm{Cu^{2+}}$、$\\mathrm{Mg^{2+}}$ 等金属离子',
        steps: [
          '利用铝的两性：加过量 $\\mathrm{NaOH}$ 可使 $\\mathrm{Al^{3+}}$ 转化为 $[\\mathrm{Al(OH)_4}]^-$ 留在滤液，与 $\\mathrm{Fe(OH)_3}$、$\\mathrm{Mg(OH)_2}$ 分离',
          '氧化后调 $\\mathrm{pH}$ 除铁：先用 $\\mathrm{H_2O_2}$ 将 $\\mathrm{Fe^{2+}}$ 氧化为更易沉淀的 $\\mathrm{Fe^{3+}}$',
          '加入不引入新杂质的调控剂（如 $\\mathrm{CuO}$、$\\mathrm{CuCO_3}$ 或 $\\mathrm{Cu(OH)_2}$）把 $\\mathrm{pH}$ 调至 $\\mathrm{Fe^{3+}}$ 沉淀完全而目标离子未开始沉淀的区间',
        ],
      },
      {
        title: '铜与铁盐/酸反应定量判断法',
        trigger: '判断 $\\mathrm{Fe}$、$\\mathrm{Cu}$ 混合物投入 $\\mathrm{FeCl_3}$ 或酸溶液后的滤渣与滤液成分',
        steps: [
          '按还原性强弱 $\\mathrm{Fe} > \\mathrm{Cu}$ 排序：氧化剂优先与 $\\mathrm{Fe}$ 反应，耗尽后再与 $\\mathrm{Cu}$ 反应',
          '利用 $\\mathrm{Fe^{3+}}$ 与 $\\mathrm{Fe}$、$\\mathrm{Cu}$ 的反应（如 $2\\mathrm{Fe^{3+}}+\\mathrm{Cu}=2\\mathrm{Fe^{2+}}+\\mathrm{Cu^{2+}}$）进行刻蚀电路板计算',
          '若滤渣含 $\\mathrm{Fe}$ 则必含 $\\mathrm{Cu}$ 且滤液绝无 $\\mathrm{Fe^{3+}}$、$\\mathrm{Cu^{2+}}$',
        ],
      },
    ],
    pitfalls: '忽略新版人教教材将偏铝酸钠规范写作四羟基合铝酸钠 $\\mathrm{Na[Al(OH)_4]}$，或在除杂调 $\\mathrm{pH}$ 时选用引入新杂质的试剂（如提纯 $\\mathrm{CuCl_2}$ 时加 $\\mathrm{NaOH}$）。',
  },
  {
    id: 'chem_struc_atom',
    name: '原子结构与核素/同位素',
    grade: 1,
    book: '必修第一册',
    chapter: '第四章 物质结构 元素周期律',
    logicTrack: '物质结构与元素周期律',
    logicOrder: 1,
    prereqIds: ['chem_class_colloid'],
    concepts: '掌握原子的构成（质子、中子、电子）及数量关系；区分元素、核素、同位素与同素异形体；了解核外电子排布规律及碱金属、卤素单质与化合物的性质递变。',
    formulas: [
      '质量数与粒子数关系：$A = Z + N$（原子中核电荷数 $=$ 质子数 $=$ 核外电子数）',
      '离子电子数计算：$n(\\mathrm{e^-}) = Z - q$（阳离子带 $+q$，阴离子带 $-q$）',
    ],
    solvingMethods: [
      {
        title: '“四同”概念精准辨析法',
        trigger: '判断题目中多组微粒互为同位素、同素异形体还是同种物质',
        steps: [
          '同位素看原子：质子数相同、中子数不同的同一元素不同核素（如 $\\mathrm{^{12}C}$ 与 $\\mathrm{^{14}C}$）',
          '同素异形体看单质：同一元素形成的不同单质（如 $\\mathrm{O_2}$ 与 $\\mathrm{O_3}$、金刚石与石墨）',
          '化学性质主要取决于最外层电子数，同位素的化学性质几乎完全相同，物理性质不同',
        ],
      },
      {
        title: '$10\\,\\mathrm{e^-}$ 与 $18\\,\\mathrm{e^-}$ 等电子微粒速配法',
        trigger: '元素推断或微粒计算中出现等电子分子/离子线索',
        steps: [
          '以 $\\mathrm{Ne}$ 为锚点熟记 $10\\,\\mathrm{e^-}$ 家族：$\\mathrm{HF}$、$\\mathrm{H_2O}$、$\\mathrm{NH_3}$、$\\mathrm{CH_4}$、$\\mathrm{OH^-}$、$\\mathrm{NH_4^+}$、$\\mathrm{Na^+}$、$\\mathrm{Mg^{2+}}$、$\\mathrm{Al^{3+}}$ 等',
          '以 $\\mathrm{Ar}$ 为锚点熟记 $18\\,\\mathrm{e^-}$ 家族：$\\mathrm{HCl}$、$\\mathrm{H_2S}$、$\\mathrm{PH_3}$、$\\mathrm{SiH_4}$、$\\mathrm{H_2O_2}$、$\\mathrm{N_2H_4}$、$\\mathrm{HS^-}$、$\\mathrm{S^{2-}}$、$\\mathrm{Cl^-}$、$\\mathrm{K^+}$、$\\mathrm{Ca^{2+}}$',
          '核素质量数相加求离子总中子数或质子数时，逐个原子核累加并修正电荷',
        ],
      },
    ],
    pitfalls: '误把 $\\mathrm{H_2}$、$\\mathrm{D_2}$ 或 $\\mathrm{H_2O}$、$\\mathrm{D_2O}$ 当作同位素/同素异形体，或计算阴/阳离子核外电子数时加减电荷方向写反。',
  },
  {
    id: 'chem_struc_period',
    name: '元素周期表与元素周期律推断',
    grade: 1,
    book: '必修第一册',
    chapter: '第四章 物质结构 元素周期律',
    logicTrack: '物质结构与元素周期律',
    logicOrder: 2,
    prereqIds: ['chem_struc_atom'],
    concepts: '掌握周期表结构（周期、族）与短周期元素排布规律；熟练运用同周期、同主族原子半径、金属性/非金属性、最高价氧化物对应水化物酸碱性及简单气态氢化物稳定性的递变规律。',
    formulas: [
      '粒子半径比较：电子层数越多半径越大；同层序数越大半径越小，如 $r(\\mathrm{O^{2-}}) > r(\\mathrm{F^-}) > r(\\mathrm{Na^+}) > r(\\mathrm{Mg^{2+}}) > r(\\mathrm{Al^{3+}})$',
      '主族元素最高正价（$\\mathrm{O}$、$\\mathrm{F}$ 除外）：最高正价 $+$ $|$最低负价$| = 8$',
    ],
    solvingMethods: [
      {
        title: '“位—构—性”短周期元素定位法',
        trigger: '给出短周期主族元素在周期表的相对位置及化合价/半径/氢化物线索',
        steps: [
          '先根据成键数目（$\\mathrm{H}$ 1、$\\mathrm{O}$ 2、$\\mathrm{N}$ 3、$\\mathrm{C/Si}$ 4）或结构片段秒定元素族号',
          '结合“原子序数依次增大”“同周期相邻”“某元素原子半径最小/最大”唯一锁定元素',
          '写出全部元素符号后，逐项校验题目所涉性质比较（特别核查 $\\mathrm{O}$、$\\mathrm{F}$ 无正价及特例）',
        ],
      },
      {
        title: '非金属性/金属性强弱判据核查法',
        trigger: '选择题判断“能证明 X 非金属性强于 Y”的实验或数据',
        steps: [
          '非金属性强看：最高价含氧酸酸性、简单气态氢化物热稳定性、单质置换单质能力',
          '金属性强看：最高价氧化物对应水化物碱性、与水/酸反应剧烈程度、单质置换能力',
          '直接排除非最高价含氧酸（如 $\\mathrm{HClO}$、$\\mathrm{H_2SO_3}$）或氢化物水溶液酸性（如 $\\mathrm{HF < HCl}$ 不能推 $\\mathrm{F < Cl}$）',
        ],
      },
    ],
    pitfalls: '用 $\\mathrm{HCl}$ 酸性强于 $\\mathrm{H_2SO_3}$ 或用 $\\mathrm{HCl}$ 强于 $\\mathrm{HF}$ 证明非金属性强弱，或忽略 $\\mathrm{Cl}$、$\\mathrm{O}$、$\\mathrm{F}$ 等元素的特殊化合价与键角/半径例外。',
  },
  {
    id: 'chem_struc_bond',
    name: '化学键与电子式',
    grade: 1,
    book: '必修第一册',
    chapter: '第四章 物质结构 元素周期律',
    logicTrack: '物质结构与元素周期律',
    logicOrder: 3,
    prereqIds: ['chem_struc_period'],
    concepts: '区分离子键、共价键（极性键与非极性键）、离子化合物与共价化合物；掌握常见原子、离子、简单分子与离子化合物的电子式及结构式书写规范。',
    formulas: [
      '离子键与共价键共存典型：$\\mathrm{NaOH}$、$\\mathrm{Na_2O_2}$、$\\mathrm{NH_4Cl}$、$\\mathrm{Na_2SO_4}$',
      '全非金属构成的离子化合物示例：$\\mathrm{NH_4Cl}$、$\\mathrm{NH_4NO_3}$、$(\\mathrm{NH_4})_2\\mathrm{SO_4}$',
    ],
    solvingMethods: [
      {
        title: '化学键与化合物类型双线判定法',
        trigger: '判断物质所含化学键类型及属于离子化合物还是共价化合物',
        steps: [
          '只要含有离子键，一定是离子化合物（哪怕同时含共价键，如 $\\mathrm{NaOH}$、$\\mathrm{NH_4Cl}$）',
          '只含共价键的化合物才是共价化合物（注意反例：$\\mathrm{AlCl_3}$ 是共价化合物）',
          '单质（如 $\\mathrm{Cl_2}$、$\\mathrm{N_2}$）只含非极性共价键；稀有气体（$\\mathrm{He}$、$\\mathrm{Ar}$）不含化学键',
        ],
      },
      {
        title: '电子式书写四步排错法',
        trigger: '判断电子式或用电子式表示物质形成过程的正误',
        steps: [
          '阳离子（除 $\\mathrm{NH_4^+}$ 等复杂阳离子外）直接写离子符号，不加方括号与电子点',
          '阴离子与复杂阳离子必须加方括号并在右上角标电荷，同时标齐最外层孤对电子（如 $\\mathrm{O_2^{2-}}$、$\\mathrm{OH^-}$）',
          '离子化合物用箭头转移电子并合并成正确化学式；共价化合物不加方括号、不标电荷、不漏写 $\\mathrm{Cl}$/$\\mathrm{N}$/$\\mathrm{O}$ 的孤对电子',
        ],
      },
    ],
    pitfalls: '误认为“含金属元素一定是离子化合物”（如 $\\mathrm{AlCl_3}$）或“全非金属一定是共价化合物”（如 $\\mathrm{NH_4Cl}$），以及写 $\\mathrm{Na_2O_2}$、$\\mathrm{CO_2}$、$\\mathrm{N_2}$ 电子式时漏写孤对电子或错写合并形式。',
  },

  // 必修第二册
  {
    id: 'chem_elem_s',
    name: '硫及其化合物（SO₂/硫酸工业/硫酸根检验）',
    grade: 1,
    book: '必修第二册',
    chapter: '第五章 化工生产中的重要非金属元素',
    logicTrack: '元素化合物与工艺流程',
    logicOrder: 5,
    prereqIds: ['chem_elem_alcu', 'chem_redox_balance'],
    concepts: '掌握硫单质与 $\\mathrm{SO_2}$ 的多重性质（酸性氧化物、漂白性、还原性、弱氧化性）；熟悉浓硫酸的吸水性、脱水性与强氧化性（含与 $\\mathrm{Cu}$、$\\mathrm{C}$ 反应及常温钝化）；掌握工业制硫酸三阶段与 $\\mathrm{SO_4^{2-}}$ 检验流程。',
    formulas: [
      '接触法催化氧化：$2\\mathrm{SO_2} + \\mathrm{O_2} \\rightleftharpoons 2\\mathrm{SO_3}$ (催化剂、加热)',
      '铜与浓硫酸反应：$\\mathrm{Cu} + 2\\mathrm{H_2SO_4}$ (浓) $\\xrightarrow{\\triangle} \\mathrm{CuSO_4} + \\mathrm{SO_2\\uparrow} + 2\\mathrm{H_2O}$',
    ],
    solvingMethods: [
      {
        title: '$\\mathrm{SO_2}$ 褪色机理快速鉴别法',
        trigger: '判断 $\\mathrm{SO_2}$ 使品红、溴水、酸性 $\\mathrm{KMnO_4}$、石蕊或澄清石灰水变色的本质',
        steps: [
          '使品红褪色且加热恢复原色 $\\to$ 漂白性（非氧化还原，结合成不稳定无色物质）',
          '使溴水、氯水、酸性 $\\mathrm{KMnO_4}$、$\\mathrm{FeCl_3}$ 溶液褪色 $\\to$ 还原性（氧化还原反应）',
          '使紫色石蕊变红不褪色 $\\to$ 酸性氧化物；与 $\\mathrm{H_2S}$ 反应生成淡黄色硫单质 $\\to$ 弱氧化性',
        ],
      },
      {
        title: '$\\mathrm{SO_4^{2-}}$ 无干扰规范检验模板',
        trigger: '实验题要求检验某溶液中是否含有 $\\mathrm{SO_4^{2-}}$',
        steps: [
          '先加足量稀盐酸酸化（排除 $\\mathrm{Ag^+}$、$\\mathrm{CO_3^{2-}}$、$\\mathrm{SO_3^{2-}}$ 干扰），观察无沉淀且无明显现象',
          '再滴加 $\\mathrm{BaCl_2}$ 溶液，若产生白色沉淀则证明含 $\\mathrm{SO_4^{2-}}$',
          '绝对避免直接加 $\\mathrm{HNO_3}$ 或 $\\mathrm{Ba(NO_3)_2}$（防止 $\\mathrm{SO_3^{2-}}$ 被氧化为 $\\mathrm{SO_4^{2-}}$）',
        ],
      },
    ],
    pitfalls: '混淆浓硫酸使蔗糖变黑（脱水性）与作干燥剂（吸水性），或在检验 $\\mathrm{SO_4^{2-}}$ 时误用稀硝酸酸化、同时滴加 $\\mathrm{HCl}$ 与 $\\mathrm{BaCl_2}$。',
  },
  {
    id: 'chem_elem_n',
    name: '氮及其化合物（NH₃/NO/NO₂/硝酸计算）',
    grade: 1,
    book: '必修第二册',
    chapter: '第五章 化工生产中的重要非金属元素',
    logicTrack: '元素化合物与工艺流程',
    logicOrder: 6,
    prereqIds: ['chem_elem_s'],
    concepts: '掌握氨气制备、喷泉实验、催化氧化与铵盐检验；理解 $\\mathrm{NO}$、$\\mathrm{NO_2}$ 与 $\\mathrm{O_2}$ 溶于水的循环吸收规律；熟练掌握稀/浓硝酸强氧化性及“氮原子守恒 $+$ 电子守恒”定量计算。',
    formulas: [
      '氨的催化氧化：$4\\mathrm{NH_3} + 5\\mathrm{O_2} \\xrightarrow{\\triangle} 4\\mathrm{NO} + 6\\mathrm{H_2O}$ (催化剂)',
      '$\\mathrm{NO_x}$ 混氧完全吸收总式：$4\\mathrm{NO_2} + \\mathrm{O_2} + 2\\mathrm{H_2O} = 4\\mathrm{HNO_3}$，$4\\mathrm{NO} + 3\\mathrm{O_2} + 2\\mathrm{H_2O} = 4\\mathrm{HNO_3}$',
    ],
    solvingMethods: [
      {
        title: '$\\mathrm{NO}/\\mathrm{NO_2}/\\mathrm{O_2}$ 溶于水电子守恒速算法',
        trigger: '计算氮氧化物与氧气混合倒扣水中后剩余气体体积及成分',
        steps: [
          '跳过中间 $3\\mathrm{NO_2}+\\mathrm{H_2O}$ 循环，直接套用电子守恒：$n(\\mathrm{NO_2}) + 3n(\\mathrm{NO}) = 4n(\\mathrm{O_2})$',
          '若等号成立则无气体剩余；若左大于右，则按差值换算出剩余 $\\mathrm{NO}$（绝不剩 $\\mathrm{NO_2}$）',
          '若右大于左，则剩余 $\\mathrm{O_2}$；若题目求剩余体积，先统一标况或同温同压比例',
        ],
      },
      {
        title: '金属与硝酸反应双守恒模板',
        trigger: '已知金属质量、硝酸浓度/体积及产物，求消耗 $\\mathrm{HNO_3}$ 量或气体体积',
        steps: [
          '氮原子守恒：总 $n(\\mathrm{HNO_3}) =$ 硝酸盐中 $n(\\mathrm{NO_3^-}) +$ 还原产物气体中 $n(\\mathrm{N})$',
          '得失电子守恒：金属失去电子总数 $= 3n(\\mathrm{NO}) + n(\\mathrm{NO_2}) + \\cdots$',
          '若是 $\\mathrm{Cu}$ 与混酸（$\\mathrm{H_2SO_4} + \\mathrm{HNO_3}$）反应，应改用离子方程 $3\\mathrm{Cu}+8\\mathrm{H^+}+2\\mathrm{NO_3^-}=3\\mathrm{Cu^{2+}}+2\\mathrm{NO\\uparrow}+4\\mathrm{H_2O}$ 按限量离子计算',
        ],
      },
    ],
    pitfalls: '忘记 $\\mathrm{NH_3}$ 不可用浓硫酸或无水 $\\mathrm{CaCl_2}$ 干燥（须用碱石灰），或在 $\\mathrm{Cu}$ 与混酸反应中只算 $\\mathrm{HNO_3}$ 提供的 $\\mathrm{H^+}$ 而漏掉 $\\mathrm{H_2SO_4}$。',
  },
  {
    id: 'chem_elem_si',
    name: '硅与无机非金属材料',
    grade: 1,
    book: '必修第二册',
    chapter: '第五章 化工生产中的重要非金属元素',
    logicTrack: '元素化合物与工艺流程',
    logicOrder: 7,
    prereqIds: ['chem_struc_period'],
    concepts: '对比硅与二氧化硅的结构、用途（芯片半导体 vs 光导纤维）；掌握二氧化硅与氢氟酸、强碱及碳酸盐的高温反应；区分传统硅酸盐材料（陶瓷、玻璃、水泥）与新型无机非金属材料（$\\mathrm{SiC}$、$\\mathrm{Si_3N_4}$、碳纳米管、石墨烯）。',
    formulas: [
      '粗硅制备：$\\mathrm{SiO_2} + 2\\mathrm{C} \\xrightarrow{\\triangle} \\mathrm{Si} + 2\\mathrm{CO\\uparrow}$ (高温)',
      '刻蚀玻璃：$\\mathrm{SiO_2} + 4\\mathrm{HF} = \\mathrm{SiF_4\\uparrow} + 2\\mathrm{H_2O}$',
    ],
    solvingMethods: [
      {
        title: '$\\mathrm{Si}$ 与 $\\mathrm{SiO_2}$ 用途与性质对号法',
        trigger: 'STSE 选择题判断硅及硅酸盐材料成分、性质与用途匹配',
        steps: [
          '单晶硅 $\\to$ 半导体、芯片、太阳能电池板；$\\mathrm{SiO_2}$ $\\to$ 光导纤维、石英玻璃、水晶',
          '陶瓷、普通玻璃、水泥属传统硅酸盐材料；$\\mathrm{SiC}$（金刚砂）、$\\mathrm{Si_3N_4}$ 属新型无机非金属材料',
          '石墨烯、碳纳米管是碳单质（属新型无机非金属材料，非有机高分子或硅酸盐）',
        ],
      },
      {
        title: '$\\mathrm{SiO_2}$ 特殊反应辨析法',
        trigger: '判断 $\\mathrm{SiO_2}$ 能否与水、酸、碱、盐反应及试剂瓶塞选择',
        steps: [
          '$\\mathrm{SiO_2}$ 不溶于水也不与水反应，除 $\\mathrm{HF}$ 外不与一般酸反应（但仍属酸性氧化物，非两性氧化物）',
          '常温能与强碱缓慢反应生成硅酸钠，故盛放 $\\mathrm{NaOH}$、$\\mathrm{Na_2CO_3}$ 等碱性溶液须用橡胶塞',
          '高温下与 $\\mathrm{Na_2CO_3}$、$\\mathrm{CaCO_3}$ 反应放 $\\mathrm{CO_2}$ 是因气体逸出驱动，不能据此推碳酸酸性弱于硅酸',
        ],
      },
    ],
    pitfalls: '混淆光导纤维成分（$\\mathrm{SiO_2}$）与芯片成分（单质 $\\mathrm{Si}$），或误把 $\\mathrm{SiO_2}+\\mathrm{C}$ 高温产物写成 $\\mathrm{CO_2}$、误认 $\\mathrm{SiO_2}$ 能与 $\\mathrm{HF}$ 反应即属两性氧化物。',
  },
  {
    id: 'chem_prin_heat_cell',
    name: '化学能与热能及原电池初步',
    grade: 1,
    book: '必修第二册',
    chapter: '第六章 化学反应与能量',
    logicTrack: '化学反应原理与电化学',
    logicOrder: 1,
    prereqIds: ['chem_redox_rule', 'chem_struc_bond'],
    concepts: '理解化学反应伴随能量变化的微观本质（旧键断裂吸热、新键形成放热）及常见放/吸热反应；掌握原电池构成条件、正负极判断、电子/离子定向移动方向及简单电极反应书写。',
    formulas: [
      '能量与键能关系：$\\Delta H = E(\\mathrm{reactants}) - E(\\mathrm{products}) = \\sum E_{\\mathrm{break}} - \\sum E_{\\mathrm{form}}$',
      '铜锌原电池（稀硫酸）：负极 $\\mathrm{Zn} - 2\\mathrm{e^-} = \\mathrm{Zn^{2+}}$，正极 $2\\mathrm{H^+} + 2\\mathrm{e^-} = \\mathrm{H_2\\uparrow}$',
    ],
    solvingMethods: [
      {
        title: '放热/吸热反应宏观+键能双判法',
        trigger: '判断反应吸放热或由键能计算反应热变化',
        steps: [
          '牢记常见吸热反应：$\\mathrm{Ba(OH)_2\\cdot 8H_2O}$ 与 $\\mathrm{NH_4Cl}$ 反应、$\\mathrm{C}$ 与 $\\mathrm{CO_2}$/水蒸气高温反应、多数分解反应',
          '牢记常见放热反应：燃烧、酸碱中和、金属与酸/水、大多数化合反应及铝热反应',
          '由键能算变化：断键吸收总能量 $-$ 成键释放总能量（正值吸热，负值放热）',
        ],
      },
      {
        title: '原电池“负失氧、电子外流、阳奔正”口诀法',
        trigger: '分析陌生原电池正负极、电极反应、电子流向及离子迁移方向',
        steps: [
          '先找自发氧化还原反应：失电子（化合价升高）的电极作负极，得电子作正极（警惕 $\\mathrm{Al}$ 在 $\\mathrm{NaOH}$ 中作负极）',
          '外电路：电子从负极经导线流向正极（不进入电解质溶液）',
          '内电路：阳离子向正极移动，阴离子向负极移动；电极反应须配平电荷与介质',
        ],
      },
    ],
    pitfalls: '误认为电子通过电解质溶液回流、误以为反应需加热就一定是吸热反应，或在判断正负极时死套金属活动性而忽略电解质介质（如 $\\mathrm{Mg}$–$\\mathrm{Al}$–$\\mathrm{NaOH}$ 电池）。',
  },
  {
    id: 'chem_prin_rate_lim',
    name: '化学反应速率与限度初步',
    grade: 1,
    book: '必修第二册',
    chapter: '第六章 化学反应与能量',
    logicTrack: '化学反应原理与电化学',
    logicOrder: 2,
    prereqIds: ['chem_mole_basic', 'chem_prin_heat_cell'],
    concepts: '掌握平均化学反应速率的定义、单位与化学计量数换算关系；熟悉浓度、温度、压强（仅对气体）、催化剂与固体表面积对速率的影响；理解可逆反应达到化学平衡的特征（正逆相等、变量不变）。',
    formulas: [
      '平均反应速率：$v = \\dfrac{\\Delta c}{\\Delta t} = \\dfrac{\\Delta n}{V\\cdot \\Delta t}$',
      '速率之比等于计量数之比：对 $a\\mathrm{A}+b\\mathrm{B}\\rightleftharpoons c\\mathrm{C}+d\\mathrm{D}$ 有 $\\dfrac{v(\\mathrm{A})}{a}=\\dfrac{v(\\mathrm{B})}{b}=\\dfrac{v(\\mathrm{C})}{c}=\\dfrac{v(\\mathrm{D})}{d}$',
    ],
    solvingMethods: [
      {
        title: '三段式速率与转化率速算模板',
        trigger: '给出初始量与某时刻量，求平均速率、转化率或平衡体积分数',
        steps: [
          '列出各物质“起始量—转化量—某时刻/平衡量”三行，统一单位（$\\mathrm{mol}$ 或 $\\mathrm{mol\\cdot L^{-1}}$）',
          '严格按化学计量数比例填写第二行转化量，第三行由起始量加减得出',
          '用 $v = \\Delta c/\\Delta t$ 计算速率（若要比较快慢，先除以各自化学计量数再换算成同一单位）',
        ],
      },
      {
        title: '平衡状态判定“动定变量法”',
        trigger: '选择题判断可逆反应在恒温恒容或恒温恒压下是否达到平衡',
        steps: [
          '本质判据：正反应速率等于逆反应速率且不为零（$v_{\\mathrm{forward}} = v_{\\mathrm{reverse}} \\neq 0$，比较不同物质须“一正一逆”且比例等于计量数）',
          '变量判据：选定某一物理量（如总压强、混合气体平均摩尔质量、密度、颜色），先看反应过程中它是否会随进度变化',
          '凡是反应前后恒定不变的量（如恒容纯气体反应中的密度、总质量），“不再变化”不能作平衡依据',
        ],
      },
    ],
    pitfalls: '忘记固体/纯液体浓度视为常数（不能用来表示反应速率或改变用量加快速率），以及在恒容通入惰性气体时误以为增大压强加快速率。',
  },
  {
    id: 'chem_org_basic',
    name: '乙烯、乙醇、乙酸与基本营养物质',
    grade: 1,
    book: '必修第二册',
    chapter: '第七章 有机化合物',
    logicTrack: '有机化学基础与合成',
    logicOrder: 1,
    prereqIds: ['chem_struc_bond'],
    concepts: '掌握甲烷取代、乙烯加成/加聚、乙醇催化氧化/置换及乙酸酸性/酯化反应；熟悉官能团与典型性质对应关系；了解糖类（葡萄糖、蔗糖、淀粉、纤维素）、油脂、蛋白质的水解与检验。',
    formulas: [
      '乙醇催化氧化：$2\\mathrm{CH_3CH_2OH} + \\mathrm{O_2} \\xrightarrow{\\triangle} 2\\mathrm{CH_3CHO} + 2\\mathrm{H_2O}$ (Cu/Ag)',
      '酯化反应：$\\mathrm{CH_3COOH} + \\mathrm{CH_3CH_2OH} \\rightleftharpoons \\mathrm{CH_3COOCH_2CH_3} + \\mathrm{H_2O}$ (浓 $\\mathrm{H_2SO_4}$、加热)',
    ],
    solvingMethods: [
      {
        title: '官能团性质与反应类型对照法',
        trigger: '由有机物结构判断能否发生加成、取代、加聚、氧化或使溴水/$\\mathrm{KMnO_4}$ 褪色',
        steps: [
          '碳碳双键 $\\to$ 加成（溴水/$\\mathrm{H_2}$）、加聚、被酸性 $\\mathrm{KMnO_4}$ 氧化褪色',
          '羟基 $-\\mathrm{OH}$ $\\to$ 与 $\\mathrm{Na}$ 产 $\\mathrm{H_2}$、催化氧化为醛、与羧酸发生酯化（取代）反应',
          '羧基 $-\\mathrm{COOH}$ $\\to$ 与 $\\mathrm{Na_2CO_3}$/$\\mathrm{NaHCO_3}$ 反应放 $\\mathrm{CO_2}$、酯化反应（酸脱羟基醇脱氢）',
        ],
      },
      {
        title: '乙酸乙酯制备三要素核查法',
        trigger: '实验题分析制取乙酸乙酯的试剂顺序、导管位置与饱和 $\\mathrm{Na_2CO_3}$ 作用',
        steps: [
          '加药顺序：先加乙醇，再边摇边加浓硫酸，冷却后加乙酸（防飞溅与挥发）',
          '导管置于饱和 $\\mathrm{Na_2CO_3}$ 溶液液面上方（防倒吸）',
          '饱和 $\\mathrm{Na_2CO_3}$ 作用：溶解乙醇、中和乙酸、降低乙酸乙酯溶解度以利分层',
        ],
      },
    ],
    pitfalls: '误把乙烯使酸性 $\\mathrm{KMnO_4}$ 褪色也叫加成反应、误用饱和 $\\mathrm{NaOH}$ 收集乙酸乙酯（会导致酯水解），或混淆淀粉与纤维素互为同分异构体（因 $n$ 值不同并非同分异构体）。',
  },
  {
    id: 'chem_elem_resource',
    name: '自然资源开发与海水提溴碘',
    grade: 1,
    book: '必修第二册',
    chapter: '第八章 化学与可持续发展',
    logicTrack: '元素化合物与工艺流程',
    logicOrder: 8,
    prereqIds: ['chem_elem_cl', 'chem_elem_s'],
    concepts: '掌握金属冶炼的三大方法（热分解法、热还原法、电解法）与金属活动性的对应关系；熟悉海水提溴（空气吹出法富集）、海带提碘的氧化萃取蒸馏全流程，了解煤石油天然气综合利用与绿色化学理念。',
    formulas: [
      '海水提溴氧化步骤：$\\mathrm{Cl_2} + 2\\mathrm{Br^-} = 2\\mathrm{Cl^-} + \\mathrm{Br_2}$',
      '溴的吸收富集：$\\mathrm{Br_2} + \\mathrm{SO_2} + 2\\mathrm{H_2O} = 2\\mathrm{HBr} + \\mathrm{H_2SO_4}$',
    ],
    solvingMethods: [
      {
        title: '金属冶炼方法按活动性分档法',
        trigger: '判断工业制取 $\\mathrm{Na}$、$\\mathrm{Mg}$、$\\mathrm{Al}$、$\\mathrm{Fe}$、$\\mathrm{Cu}$、$\\mathrm{Hg}$、$\\mathrm{Ag}$ 的正确原料与方法',
        steps: [
          '活泼金属（$\\mathrm{K}$、$\\mathrm{Ca}$、$\\mathrm{Na}$、$\\mathrm{Mg}$、$\\mathrm{Al}$）：电解法（电解熔融 $\\mathrm{NaCl}$、$\\mathrm{MgCl_2}$、$\\mathrm{Al_2O_3}$；注意 $\\mathrm{AlCl_3}$ 不导电不可电解）',
          '较活泼金属（$\\mathrm{Zn}\\sim\\mathrm{Cu}$）：热还原法（$\\mathrm{CO}$、$\\mathrm{H_2}$、$\\mathrm{C}$ 或铝热剂还原）',
          '不活泼金属（$\\mathrm{Hg}$、$\\mathrm{Ag}$）：热分解法；极不活泼（$\\mathrm{Pt}$、$\\mathrm{Au}$）：物理方法',
        ],
      },
      {
        title: '海水提溴与海带提碘流程拆解法',
        trigger: '工艺流程题分析富集目的、氧化剂/还原剂选择及萃取分离操作',
        steps: [
          '提溴“氧化—吹出—吸收—再氧化”：中间用 $\\mathrm{SO_2}$ 吸收是为了富集低浓度 $\\mathrm{Br_2}$，并非直接分离',
          '提碘“灼烧—浸取—过滤—氧化—萃取—分液—蒸馏”：优先选绿色氧化剂 $\\mathrm{H_2O_2}$，萃取剂常用 $\\mathrm{CCl_4}$ 或苯',
          '区分物理变化（分馏、萃取、蒸馏、裂化/裂解均需辨别：分馏物理，裂化/裂解/干馏均为化学变化）',
        ],
      },
    ],
    pitfalls: '误把电解熔融 $\\mathrm{MgO}$ 或 $\\mathrm{AlCl_3}$ 作为工业冶炼 $\\mathrm{Mg}$、$\\mathrm{Al}$ 的方法，或混淆煤的干馏/石油裂化（化学变化）与石油分馏（物理变化）。',
  },
];
