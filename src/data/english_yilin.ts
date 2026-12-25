import type { KpSeed } from './seedTypes';

export const ENGLISH_YILIN_SEEDS: KpSeed[] = [
  // ==================== 必修第一册 (Grade 1) ====================
  {
    id: 'eng_b1_sentence_patterns',
    name: '句子成分与五大基本句型',
    grade: 1,
    book: '必修第一册',
    chapter: 'Unit 1 Back to school',
    logicTrack: '词法、时态与语态主线',
    logicOrder: 1,
    prereqIds: [],
    concepts:
      '句子成分（主语 S、谓语 V、宾语 O、表语 P、宾补 OC、定语、状语）是分析英语长难句和写作纠错的底层框架。五大基本句型分别为 SV、SVP、SVO、SVOO、SVOC（外加常见变体 SVA 与 SVOA），判断及物/不及物动词与系动词是区分句型的核心。',
    formulas: [
      'SV / SVA: Subject + Intransitive Verb (+ Adverbial)',
      'SVP: Subject + Linking Verb (be/seem/become/look/stay) + Predicative',
      'SVO / SVOO / SVOC: Subject + Transitive Verb + Object (+ Indirect/Direct Object or Object Complement)',
    ],
    solvingMethods: [
      {
        title: '谓语动词定型法',
        trigger: '判断简单句句型、语法填空或改错中成分残缺/多余',
        steps: [
          '先剔除介词短语、副词及修饰性定语，找出核心主语和谓语动词',
          '判断动词类型：不及物动词后不直接跟宾语（SV/SVA），系动词后跟形容词或名词作表语（SVP）',
          '若为及物动词且后跟两项成分，用“逻辑主谓检验”：若能构成主谓/主表关系则是 SVOC（如 make him happy），否则为双宾 SVOO（如 give him a book）',
        ],
      },
      {
        title: '双谓语排雷法',
        trigger: '句中同时出现两个动词，需判断是并列谓语还是非谓语/从句',
        steps: [
          '逐个标记句中所有动词原型或时态形式',
          '检查两个动词之间是否有并列连词（and/but/or）或从属连词（that/which/when 等）',
          '若无任何连词，则只能保留一个核心谓语，其余动词必须转化为非谓语动词',
        ],
      },
    ],
    pitfalls:
      '把感官系动词（look/sound/taste/smell/feel）误用副词作表语（如 tastes well 应为 tastes good）；或写出“无连词连接两个独立主谓句”的逗号拼接病句。',
  },
  {
    id: 'eng_b1_art_pron_prep',
    name: '冠词、代词与介词核心用法',
    grade: 1,
    book: '必修第一册',
    chapter: 'Unit 1 Back to school · Reading & Vocabulary',
    logicTrack: '词法、时态与语态主线',
    logicOrder: 2,
    prereqIds: ['eng_b1_sentence_patterns'],
    concepts:
      '虚词（冠词 a/an/the、代词 it/one/that/those/反身代词、高频介词）是江苏新高考语法填空“无提示词”空的高频命题点。冠词区分泛指/特指与固定搭配；代词考查指代一致性与形式主语/宾语 it；介词重在动宾/形容词固定搭配及时间、方式、原因逻辑。',
    formulas: [
      'a/an (泛指单数可数，看读音音素) vs. the (特指/独一/序数词/最高级/再次提及)',
      'it (同一物，或作形式主语/宾语) / one (同类异物单数) / that (同类异物特指单数或不可数) / those (复数)',
      '常考介词搭配: be devoted to / contribute to / result in / be aware of / in terms of',
    ],
    solvingMethods: [
      {
        title: '名词前定冠/不定冠二步判定法',
        trigger: '语法填空无提示词空位于“名词（或形容词+名词）”之前',
        steps: [
          '看该名词是否可数且单数：若后文有定语从句、of 短语或上文已提及，优先填特指 the',
          '若为首次提及的单数可数名词，表“一个/一类”，看紧跟单词的首音素（非首字母）填 a 或 an（如 a useful tool, an honest boy）',
          '检查是否命中固定短语（如 make a difference, in the distance, at the same time）',
        ],
      },
      {
        title: '代词指代锁格法',
        trigger: '句子缺少主语或宾语，且上下文已出现名词对象',
        steps: [
          '确认空缺对象是“同一事物”（it/they/them）还是“同类另一事物”（one/ones/that/those）',
          '若句子出现 it is + adj./n. + to do/that... 或动词 find/make/consider + it + adj. + to do，直接锁定形式代词 it',
          '若主语与宾语指向同一人/物，使用反身代词（himself/themselves/itself）',
        ],
      },
    ],
    pitfalls:
      '混淆“音素”与“字母”（误填 an university 或 a hour）；忽略介词 to 后接动名词（如 look forward to hearing, be used to getting）。',
  },
  {
    id: 'eng_b1_adj_adv_comp',
    name: '形容词与副词比较级/最高级',
    grade: 1,
    book: '必修第一册',
    chapter: 'Unit 2 Let\'s talk teens',
    logicTrack: '词法、时态与语态主线',
    logicOrder: 3,
    prereqIds: ['eng_b1_sentence_patterns', 'eng_b1_art_pron_prep'],
    concepts:
      '形容词修饰名词或作表语、宾补，副词修饰动词、形容词、其他副词或整个句子。比较级与最高级常结合倍数表达、the more...the more... 句型及修饰词（much/far/even/a bit/rather）在新高考语法填空与写作中考查。',
    formulas: [
      'The + 比较级 (+ S + V), the + 比较级 (+ S + V)（越……就越……）',
      '比较级 + than any other + 单数名词（同一范围内最高级意义）',
      '倍数 + as + 原级 + as / 倍数 + 比较级 + than / 倍数 + the + 名词(size/length/height) + of',
    ],
    solvingMethods: [
      {
        title: '词性功能定位法',
        trigger: '语法填空给出形容词或副词提示词',
        steps: [
          '看空格所处句法位置：修饰名词或跟在系动词后用形容词；修饰动词、形容词、过去分词或置于句首修饰全句用副词',
          '若句中出现 than、much/even/far、by far 或隐性前后对比语境，转为比较级',
          '若出现 in/of/among 明确范围（三者及以上）或 one of the + adj. + 复数名词，转为最高级',
        ],
      },
      {
        title: '隐性比较语境识别法',
        trigger: '句中无 than 却暗示程度变化或前后对比',
        steps: [
          '查找标志词：ever, even, much, far, still, no longer, instead, previously, become/get',
          '结合上下文判断是否在对比“过去与现在”或“两者优劣”',
          '注意否定词 + 比较级（如 couldn\'t be better / nothing is more important than）实际表达最高级含义',
        ],
      },
    ],
    pitfalls:
      '在比较级前误用 very/quite（应使用 much/even/far/a lot）；忽略以 -ly 结尾的形容词（如 friendly, lonely, likely, deadly）不能直接当作副词修饰动词。',
  },
  {
    id: 'eng_b1_tense_simple_cont',
    name: '一般时态与进行时态辨析',
    grade: 1,
    book: '必修第一册',
    chapter: 'Unit 2 Let\'s talk teens · Grammar & Usage',
    logicTrack: '词法、时态与语态主线',
    logicOrder: 4,
    prereqIds: ['eng_b1_sentence_patterns'],
    concepts:
      '一般现在时表示客观真理、习惯规律或时间/条件状语从句中的“主将从现”；一般过去时强调过去某个确定时间发生的动作；现在/过去进行时强调某一时刻正在进行或暂时的行为状态，也可带感情色彩（always/constantly + doing）。',
    formulas: [
      '一般现在时（主将从现）: If/When/Unless/As soon as + S + do/does, S + will + do',
      '现在进行时: am/is/are + doing（此刻进行/现阶段持续/表赞叹或抱怨）',
      '过去进行时: was/were + doing（过去某刻正在进行，常与 when/while 引导的一般过去时连用）',
    ],
    solvingMethods: [
      {
        title: '时间状语与主句锚定法',
        trigger: '语法填空给出动词提示词且判断其为谓语动词',
        steps: [
          '优先圈画句内时间状语（yesterday, in 2020, every year, currently, at that moment）',
          '若无显性时间词，回看同句或前后句的谓语动词时态，保持“时间轴一致”',
          '区分“习惯/客观事实”（一般现在时）与“临时/正在进行”（进行时），最后核对主谓单复数',
        ],
      },
      {
        title: 'when/while 交叉时态检验法',
        trigger: '复合句含 when 或 while 且两动词长短不一',
        steps: [
          '判定动作持续性：短暂瞬间动词（hit, knock, ring, arrive）多用一般过去时',
          '背景持续动作（walk, sleep, study, wait）多用过去进行时',
          '若两动作均长时间同时发生，用 while 连接双过去进行时（was/were doing... while ...was/were doing）',
        ],
      },
    ],
    pitfalls:
      '状态动词（know, believe, belong to, consist of, seem）误用进行时；在描述客观真理或科学定论的宾语从句中随主句机械改成过去时。',
  },
  {
    id: 'eng_b1_rel_clause_pron',
    name: '限制性定语从句（关系代词）',
    grade: 1,
    book: '必修第一册',
    chapter: 'Unit 3 Getting along with others',
    logicTrack: '非谓语动词与三大从句',
    logicOrder: 1,
    prereqIds: ['eng_b1_sentence_patterns'],
    concepts:
      '限制性定语从句紧跟先行词，删去后句意不完整。关系代词（that, which, who, whom, whose, as）在从句中充当主语、宾语、表语或定语；其选用取决于“先行词指人/指物”和“从句缺少什么成分”。',
    formulas: [
      '先行词(人) + who/that(主/宾) | whom(宾) | whose(定语, = of whom)',
      '先行词(物) + which/that(主/宾) | whose(定语, = of which)',
      '只用 that 常见场景: 先行词含 all/little/much/none/everything、最高级、序数词、the only/very 或既有人又有物',
    ],
    solvingMethods: [
      {
        title: '三步定关系代词法',
        trigger: '名词后紧跟空格引导从句，且从句不完整',
        steps: [
          '圈定先行词并判断是指人、指物还是人+物',
          '把先行词代入定语从句，看它在从句中充当主语、宾语还是所有格定语',
          '若表示“……的”且后紧接名词，锁定 whose；否则按人/物及只用 that 的特殊清单选词',
        ],
      },
      {
        title: '主谓一致穿透法',
        trigger: '关系代词在从句中作主语，需填从句谓语动词形式',
        steps: [
          '跳过 who/which/that，直接回到被修饰的先行词确定单复数',
          '注意区分 one of + 复数名词 + who + 复数动词 与 the only one of + 复数名词 + who + 单数动词',
          '结合主句或时间状语确定从句时态与语态',
        ],
      },
    ],
    pitfalls:
      '误把 whose 当作只能指人（whose 既可指人也可指物，如 the house whose roof is red）；从句谓语动词未和先行词保持单复数一致，或重复保留了宾语代词（如 the book that I bought it）。',
  },
  {
    id: 'eng_b1_rel_clause_adv',
    name: '关系副词 where/when/why 引导定语从句',
    grade: 1,
    book: '必修第一册',
    chapter: 'Unit 4 Looking good, feeling good',
    logicTrack: '非谓语动词与三大从句',
    logicOrder: 2,
    prereqIds: ['eng_b1_rel_clause_pron'],
    concepts:
      '当先行词表示地点/抽象地点（situation, case, stage, point, occasion, atmosphere）、时间或原因（reason），且定语从句自身主谓宾结构完整、只缺状语时，使用关系副词 where (= in/at/on which)、when (= in/at/on/during which) 或 why (= for which)。',
    formulas: [
      '地点/抽象名词(case/stage/situation/point) + where (= in/at/on which) + 完整从句',
      '时间名词(day/time/occasion/moment) + when (= in/on/at/during which) + 完整从句',
      'the reason + why (= for which) + 完整从句',
    ],
    solvingMethods: [
      {
        title: '代入还原检完整法',
        trigger: '先行词为地点、时间、reason 或抽象场景名词，纠结用 which/that 还是 where/when/why',
        steps: [
          '遮住关系词，检查后面从句的主语、谓语、宾语（或表语）是否完整',
          '若缺主语或宾语，即便先行词是地点/时间/reason，也必须用关系代词 which/that',
          '若结构完整，将先行词加介词放回从句末尾（如 in the situation / on the day / for the reason），通顺则选 where/when/why',
        ],
      },
      {
        title: '抽象地点名词雷达法',
        trigger: '遇到 situation, condition, case, point, stage, activity, system, atmosphere 等词',
        steps: [
          '意识到这些名词在高中语法填空中常被视作“抽象地点”',
          '直接检验从句是否表达“在该情境/阶段/制度中发生了……”',
          '若缺地点/范围状语，果断填入 where 或对应介词+which',
        ],
      },
    ],
    pitfalls:
      '见地点就填 where、见时间就填 when、见 reason 就填 why（如 This is the reason that/which he gave me 中 gave 缺宾语，不能用 why）。',
  },
  {
    id: 'eng_b1_read_detail',
    name: '阅读理解细节定位与同义替换',
    grade: 1,
    book: '必修第一册',
    chapter: 'Unit 4 Looking good, feeling good · Reading',
    logicTrack: '阅读理解与七选五主线',
    logicOrder: 1,
    prereqIds: ['eng_b1_sentence_patterns', 'eng_b1_adj_adv_comp'],
    concepts:
      '细节理解题占新高考阅读理解总题量半数以上，核心能力是“题干关键词回文定位 + 句子精读对比 + 识别同义替换（paraphrase）”。干扰项通常采用偷换概念、无中生有、绝对化措辞（only/never/all）或张冠李戴。',
    formulas: [
      '解题链路: 划题干关键词 -> 回文精准定位 -> 对比原文主干与选项 -> 锁定同义替换',
      '高频同义替换: 词性转换 / 上下义词 / 正话反说 / 解释说明 / 句式主动被动互换',
    ],
    solvingMethods: [
      {
        title: '关键词双向定位法',
        trigger: '题干含具体人名、数字、专有名词或明确事实提问（What/Why/How/Which）',
        steps: [
          '划出题干中不易被替换的硬核定位词（大写词、数字、时间、专业名词）',
          '按段落顺序扫读原文（题文同序原则），锁定定位词所在句及其前后各一句',
          '比对原文核心谓语和宾语与四个选项，优先选出改写措辞但逻辑一致的同义替换项',
        ],
      },
      {
        title: '干扰项四大特征排除法',
        trigger: '两个选项看似都沾边，容易纠结误选',
        steps: [
          '核查范围与程度词：排除将原文 some/may/usually 偷换为 all/must/always 的绝对化选项',
          '核查因果与主被动：警惕颠倒因果、偷换动作发出者或把未然说成已然的项',
          '剔除“原词照抄但逻辑拼凑”的选项，往往同义改写项才是正确答案',
        ],
      },
    ],
    pitfalls:
      '仅凭“选项里原词出现最多”就直接勾选（典型原词拼凑陷阱）；定位后只看半句，漏看转折词 but/however 之后真正的答案句。',
  },

  // ==================== 必修第二册 (Grade 1) ====================
  {
    id: 'eng_b2_passive_sva',
    name: '被动语态与主谓一致',
    grade: 1,
    book: '必修第二册',
    chapter: 'Unit 1 Lights, camera, action! / Unit 2 Be sporty, be healthy',
    logicTrack: '词法、时态与语态主线',
    logicOrder: 5,
    prereqIds: ['eng_b1_tense_simple_cont'],
    concepts:
      '被动语态强调动作的承受者，基本结构为 be + 过去分词（可与进行时、完成时及情态动词叠加）。主谓一致遵循三大原则：语法一致、意义一致与就近原则，重点考查修饰成分隔离主语后的精准找主语能力。',
    formulas: [
      '高频被动: is/was being done (进行被动) | has/have/had been done (完成被动) | modal + be done',
      '就近原则: not only...but also... / neither...nor... / either...or... / there be',
      '就远原则: A + as well as / along with / together with / besides / rather than + B -> 谓语随 A',
    ],
    solvingMethods: [
      {
        title: '“剥洋葱”主谓一致定位法',
        trigger: '主语后跟长介词短语、非谓语、定语从句或插入语，难以确定谓语单复数',
        steps: [
          '划掉介词短语（of/in/with/as well as 等）、括号式插入语及修饰从句',
          '还原句子真正的中心主语，判断是单数概念、复数名词还是整体/个体集合名词',
          '遇到 quantity of、amount of、number of、百分比/分数 + of 时，牢记专属单复数口诀（a number of 复，the number of 单）',
        ],
      },
      {
        title: '主被动与不及物动词排雷法',
        trigger: '语法填空谓语空，不确定是否需要加 be done',
        steps: [
          '将主语与提示动词连读，判断主语是“执行者”还是“承受者”',
          '核查动词是否为无被动词（happen, occur, take place, belong to, consist of, break out, remain）',
          '若为及物动词表被动且缺宾语，组合“对应时态的 be 动词 + 过去分词”',
        ],
      },
    ],
    pitfalls:
      '把“主动表被动”词（如 sell well, write smoothly, wash easily, be worth doing）误改为被动语态；把 the number of + 复数名词误用复数谓语。',
  },
  {
    id: 'eng_b2_perfect_tenses',
    name: '现在完成时与过去完成时辨析',
    grade: 1,
    book: '必修第二册',
    chapter: 'Unit 2 Be sporty, be healthy · Extended Reading',
    logicTrack: '词法、时态与语态主线',
    logicOrder: 6,
    prereqIds: ['eng_b1_tense_simple_cont', 'eng_b2_passive_sva'],
    concepts:
      '现在完成时（have/has done）连接“过去与现在”，表示动作已完成并对现在产生影响，或从过去持续到现在；过去完成时（had done）表示“过去的过去”，必须以某个明确的过去时间点或过去动作为参照基准。',
    formulas: [
      '现在完成时: have/has + done（标志: since + 过去点, for + 时段, so far, up to now, in/over the past X years）',
      '过去完成时: had + done（标志: by the end of + 过去时间, by the time + 一般过去时, before/after + 过去事件）',
      '固定句型: This/It is the first time that + have/has done | It was the first time that + had done',
    ],
    solvingMethods: [
      {
        title: '时间基准点定位法',
        trigger: '语法填空动词提示词出现“已经/自从/到……为止”语义',
        steps: [
          '先寻找参照时间锚点：锚点在“现在”（now, so far, lately, over the last decade），选现在完成时',
          '若锚点在“过去”（如 by last Friday, when I arrived, 宾语从句主句为 said/found/realized），选过去完成时',
          '无过去参照动作时，严禁凭空使用 had done，应退回一般过去时或现在完成时',
        ],
      },
      {
        title: '瞬间动词持续转化法',
        trigger: '句子同时出现 for + 一段时间 / since 且动词为瞬间动词',
        steps: [
          '识别非延续性动词（buy, borrow, leave, join, die, marry, start）',
          '在肯定完成时态中不能直接接 for + 时段，需转为延续表达（have/keep/be away/be in/be dead/be married）',
          '若在 It is + 时间段 + since + 一般过去时句型中，则可直接用瞬间动词过去式',
        ],
      },
    ],
    pitfalls:
      '在含 in/over/during the past five years 的句子里误用一般过去时（该结构默认指向到现在为止，应用现在完成时）；未出现过去参照点就乱用过去完成时 had done。',
  },
  {
    id: 'eng_b2_participle_attr_pred',
    name: '动词-ing 与过去分词作定语和表语',
    grade: 1,
    book: '必修第二册',
    chapter: 'Unit 3 Festivals and customs',
    logicTrack: '非谓语动词与三大从句',
    logicOrder: 3,
    prereqIds: ['eng_b1_sentence_patterns', 'eng_b1_adj_adv_comp'],
    concepts:
      '分词作定语和表语时具有形容词特征。动词-ing（现在分词）表主动或正在进行（令人……的）；过去分词（-ed）表被动或已经完成（感到……的）。作定语时单个分词常前置，分词短语必须后置。',
    formulas: [
      '前置/后置定语: developing country (正在发展) vs. developed country (已发展)',
      '情绪类分词作表语/定语: exciting news (令人兴奋的) vs. excited audience (感到兴奋的)',
      '表语用法: S + linking verb (be/look/feel/seem/remain) + doing (特征) / done (感受或状态)',
    ],
    solvingMethods: [
      {
        title: '逻辑主谓翻译检验法',
        trigger: '名词前后或系动词后出现动词提示词，判断填 -ing 还是 -ed',
        steps: [
          '找出被修饰的名词（定语）或主语（表语）作为逻辑主语',
          '判断逻辑关系：若“主动发出/正在进行/令人产生某感受”，用 doing',
          '若“被动承受/动作已完成/自身产生某感受”，用 done（如 a broken vase, a book written by Lu Xun）',
        ],
      },
      {
        title: '情绪动词双态锁定法',
        trigger: '提示词为 interest, excite, amaze, shock, satisfy, tire, puzzle, disappoint 等情绪动词',
        steps: [
          '被修饰对象若是“事物、消息、经历、风景”或引发情绪的源头，通常用 -ing',
          '被修饰对象若是“人”或人的表情/声音（look, expression, voice, eyes），通常用 -ed',
          '注意修饰“某人令人惊讶的行为/表现”时，若强调给别人带来的感受仍用 -ing（如 an annoying habit）',
        ],
      },
    ],
    pitfalls:
      '误以为修饰人就绝对用 -ed（如 an inspiring teacher 强调老师令人鼓舞，须用 -ing）；混淆不及物动词过去分词（如 fallen leaves 落叶表完成，并非被动）。',
  },
  {
    id: 'eng_b2_modal_verbs',
    name: '情态动词核心用法与推测',
    grade: 1,
    book: '必修第二册',
    chapter: 'Unit 4 Exploring literature',
    logicTrack: '词法、时态与语态主线',
    logicOrder: 7,
    prereqIds: ['eng_b1_tense_simple_cont'],
    concepts:
      '情态动词（can/could, may/might, must, should/ought to, shall, will/would, need）本身无词尾变化，后接动词原形。高考重难点在“表推测的语气强弱”和“情态动词 + have done 对过去动作的推测与虚拟懊悔”。',
    formulas: [
      '对现在/将来推测: must (肯定一定) | may/might/could (可能) | can\'t/couldn\'t (肯定不可能)',
      '对过去推测: must/may/might/can\'t + have done',
      '过去虚拟/责备: should/ought to have done (本该做却没做) | shouldn\'t have done (本不该做却做了) | needn\'t have done (本不必做却做了)',
    ],
    solvingMethods: [
      {
        title: '时间+语气二维选词法',
        trigger: '语篇、完形或写作中表达推测、建议、义务或后悔',
        steps: [
          '先判断时间指向：针对现在/将来用 modal + do/be doing；针对过去用 modal + have done',
          '再判肯定/否定与确定度：极肯定推测用 must，否定“不可能”用 can\'t（绝不用 mustn\'t）',
          '若带有“本该做未做/本不必做却做了”的评价语气，选用 should(n\'t) / needn\'t have done',
        ],
      },
      {
        title: '一词多义语境匹配法',
        trigger: '遇到 shall, will, would, can 在阅读或完形中的熟词僻义',
        steps: [
          'shall 在二/三人称中表警告、规定、允诺（如 Rules state that phones shall be turned off）',
          'can 在肯定句中可表“有时会”（如 Temperatures can drop below zero in April）',
          'mustn\'t 只表“禁止”，而 need/have to 的否定 don\'t have to / needn\'t 才表“不必”',
        ],
      },
    ],
    pitfalls:
      '把“一定不是”错写成 mustn\'t（正确为 can\'t）；混淆 didn\'t need to do（没必要且通常没做）与 needn\'t have done（没必要却做了）。',
  },
  {
    id: 'eng_b2_read_word_guess',
    name: '阅读理解词义猜测题',
    grade: 1,
    book: '必修第二册',
    chapter: 'Unit 4 Exploring literature · Reading',
    logicTrack: '阅读理解与七选五主线',
    logicOrder: 2,
    prereqIds: ['eng_b1_read_detail'],
    concepts:
      '词义猜测题要求根据上下文语境推断生词、短语或代词的指代义。命题依赖“语境线索高于字典字面义”原则，常用六大线索：定义解释、同义/近义并列、反义转折、因果逻辑、举例说明及构词法（前缀/后缀）。',
    formulas: [
      '定义/举例信号: that is (to say), in other words, namely, mean, for example, such as, 破折号/同位语',
      '同义/反义信号: and, or, similarly (同向) | but, however, unlike, whereas, while, instead of (反向)',
      '构词法公式: 否定前缀(un-/in-/im-/dis-/mis-) + 词根 + 词性后缀(-tion/-ment/-ous/-ible)',
    ],
    solvingMethods: [
      {
        title: '逻辑关系同反推断法',
        trigger: '画线生词所在句含并列、转折、对比或因果连接词',
        steps: [
          '识别画线词的词性及感情色彩（褒义/贬义/中性）',
          '寻找同句或上下句中的逻辑路标词（but/while/likewise/because/therefore）',
          '用“同向取近义、反向取反义”推导概念，代入原文验证通顺度',
        ],
      },
      {
        title: '代词回溯就近核验法',
        trigger: '题干询问画线代词（it, this, that, they, such + n.）指代什么',
        steps: [
          '立即回到该代词前一句（必要时前两句）查找同单复数名词或完整事件概念',
          '警惕主语干扰：将候选名词/短语完整替换到原句中读一遍，核查语法和语义双重合理',
          '优先排除“只沾边了局部单词”的片段选项，选中完整表达该动作或事物的项',
        ],
      },
    ],
    pitfalls:
      '望文生义直接选熟词最常见的中文释义（高考专考熟词生义，需以语境为准）；代词指代题未核对单复数一致性。',
  },
  {
    id: 'eng_b2_app_letters',
    name: '应用文写作审题框架（建议信/邀请信/道歉信）',
    grade: 1,
    book: '必修第二册',
    chapter: 'Unit 4 Exploring literature · Integrated Skills',
    logicTrack: '应用文与读后续写',
    logicOrder: 1,
    prereqIds: ['eng_b1_sentence_patterns', 'eng_b2_modal_verbs'],
    concepts:
      '江苏新高考应用文（约 80 词，15 分）重在“要点全、交际得体、结构清晰、语言地道”。建议信、邀请信、道歉信三大基础书信均采用“三段式”：首段说明身份与写信目的；中段分条落实核心要点并给理由；尾段礼貌期盼回复或再次致意。',
    formulas: [
      '建议信: I\'m writing to offer some practical suggestions on... / Firstly, it is advisable to do... / I hope these tips will be of great help.',
      '邀请信: Learning that..., I\'m delighted to invite you to... / The event is scheduled to be held at... on... / Your presence will surely make a difference.',
      '道歉信: I\'m terribly sorry for... / What happened was that... / To make up for it, I\'d like to...',
    ],
    solvingMethods: [
      {
        title: '“5W1H+身份语气”五秒审题法',
        trigger: '拿到应用文题目开始动笔前',
        steps: [
          '划出收信人身份与关系，确定称呼（Dear Sir/Madam 或 Dear Chris）与语域（正式/半正式）',
          '提取题目必写要点并编号，确保中段覆盖全部信息且有适度合理拓展',
          '锁定全文主体时态（邀请未发生多用一般将来时，道歉已完成多用一般过去时/完成时）',
        ],
      },
      {
        title: '三段式功能句组装法',
        trigger: '避免句式单调、字数过少或要点堆砌',
        steps: [
          '首段（2 句）：寒暄/背景引出 + 开门见山表明写信目的',
          '中段（3–4 句）：用逻辑衔接词（Firstly / What\'s more / Besides）展开 2–3 个要点，每个要点采用“观点 + 细节/原因”结构',
          '尾段（1–2 句）：表达期待、祝福或补救意愿，落款格式左/右统一规范（Yours sincerely/truly, Li Hua）',
        ],
      },
    ],
    pitfalls:
      '遗漏题目隐含要点（如邀请信漏写具体时间、地点或活动亮点）；中文式直译礼貌用语（如误写 I very hope you can come），或把结尾落款写错位置与人名。',
  },

  // ==================== 必修第三册 (Grade 1) ====================
  {
    id: 'eng_b3_nonrestr_rel',
    name: '非限制性定语从句与 as/which 辨析',
    grade: 1,
    book: '必修第三册',
    chapter: 'Unit 1 Nature in the balance',
    logicTrack: '非谓语动词与三大从句',
    logicOrder: 4,
    prereqIds: ['eng_b1_rel_clause_pron', 'eng_b1_rel_clause_adv'],
    concepts:
      '非限制性定语从句用逗号与主句隔开，起补充说明作用，不能用 that 或 why 引导。当关系词指代整个主句时，which 只能置于主句后；as 可置于句首、句中或句尾，且常含“正如/正如……所料”之意。',
    formulas: [
      '主句, which + 谓语...（指代前面整件事，意为“这一点/这”）',
      'As is known to all / As is often the case / As we expected, + 主句',
      '名词/代词/数词 + of + which/whom（如 many of whom, half of which）',
    ],
    solvingMethods: [
      {
        title: '逗号禁词与指代位置判定法',
        trigger: '空格前有逗号，需在 that/which/as/what 之间选择',
        steps: [
          '立即排除 that（逗号后不引导定语从句），并检查前面是否有完整主句',
          '若空格位于句首且有逗号隔开、意为“正如”，锁定 as；若位于主句后且无“正如”之意，多填 which',
          '若空前有“名词/代词/数量词 + of”，且前面为完整句子（无并列连词 and），指人填 whom，指物填 which',
        ],
      },
      {
        title: '定语从句与并列句防混法',
        trigger: '出现“..., many of ____ are...”与“..., and many of ____ are...”对比题',
        steps: [
          '先看逗号后有无并列连词 and/but/so',
          '有连词则为并列句，填入普通人称/物主代词（them/it）',
          '无连词则为非限制性定语从句，必须填入关系代词（whom/which）',
        ],
      },
    ],
    pitfalls:
      '在非限制性定语从句逗号后误填 that；忽视并列连词 and 的有无，在 “..., and most of ___” 里错填 which/whom（应填 them）。',
  },
  {
    id: 'eng_b3_ing_adv_oc',
    name: '动词-ing 形式作状语与宾补',
    grade: 1,
    book: '必修第三册',
    chapter: 'Unit 1 Nature in the balance · Grammar',
    logicTrack: '非谓语动词与三大从句',
    logicOrder: 5,
    prereqIds: ['eng_b2_participle_attr_pred'],
    concepts:
      '动词-ing 形式作状语时可表示时间、原因、条件、伴随或自然而然的结果，其逻辑主语必须与主句主语一致。作宾语补足语时常接在感官动词（see/hear/notice/watch）及使役动词（leave/keep/get/have/find）后，强调宾语正在进行的动作。',
    formulas: [
      'Doing / Having done ..., S + V（主动伴随或先于谓语发生的动作）',
      '..., doing sth.（自然而然的结果状语）vs. ..., only to do sth.（出乎意料的结果）',
      'see/hear/watch/find/keep/leave + O + doing（宾语正在主动进行）',
    ],
    solvingMethods: [
      {
        title: '非谓语三步定型法（作状语）',
        trigger: '句首或逗号后出现动词提示词，且句子已存在独立谓语动词',
        steps: [
          '确认主句无连词连接，判定提示词必为非谓语动词',
          '抓出主句主语作为该动词的逻辑主语：主动关系锁定 doing 家族',
          '判时间顺序：与谓语同时/伴随/紧接着发生用 doing；明显先于谓语动词发生用 having done',
        ],
      },
      {
        title: '宾补动宾核验法',
        trigger: '动词位于感官/使役动词 + 宾语之后',
        steps: [
          '将“宾语 + 提示词”拆出看作一个小句子',
          '若宾语正在主动执行动作，填 doing（如 I saw him running）',
          '若强调动作全过程则用省 to 不定式（do），若为被动则用 done',
        ],
      },
    ],
    pitfalls:
      '垂悬分词错误（逻辑主语与主句主语不一致，如 Walking in the park, a dog bit him）；句末用逗号直接加动词原形表达结果状语（应改为 doing）。',
  },
  {
    id: 'eng_b3_infinitive_attr_adv',
    name: '动词不定式作定语和状语',
    grade: 1,
    book: '必修第三册',
    chapter: 'Unit 2 Natural disasters',
    logicTrack: '非谓语动词与三大从句',
    logicOrder: 6,
    prereqIds: ['eng_b2_participle_attr_pred'],
    concepts:
      '动词不定式（to do）作定语通常表示将要发生的动作，或紧跟在序数词、最高级、the only/last 及抽象名词（chance, ability, way, decision, effort, right）之后。作状语主要表目的、出乎意料的结果（only to do）或情绪/程度原因（be glad to do, too...to...）。',
    formulas: [
      '抽象名词(way/chance/ability/effort/promise) / the first/only + n. + to do',
      'To do sth. / In order to do sth. / So as to do sth. （目的状语，so as to 不置句首）',
      '..., only to do sth. （意外结果）| adj. + enough to do / too + adj. + to do',
    ],
    solvingMethods: [
      {
        title: '不定式定语标志词捕捉法',
        trigger: '名词后有动词提示词且无从句引导词',
        steps: [
          '检查前置修饰词：含序数词（first/second）、最高级或 only/last 时，优先锁定 to do（如 the first person to arrive）',
          '检查名词是否为抽象意愿/能力词（chance, opportunity, determination, attempt, way），优先用 to do 作后置定语',
          '若动词为不及物动词，必须补上恰当介词（如 a house to live in, a pen to write with）',
        ],
      },
      {
        title: '目的与意外结果区分法',
        trigger: '动词处于句首或逗号后，在 doing 与 to do 之间纠结',
        steps: [
          '翻译验证：表“为了……”的目的意味，填入 to do / in order to do',
          '若位于句末且前面有 only，表示令人失望或意外的结果，锁定 only to do（如 He hurried to the station, only to find the train gone）',
          '若为顺理成章、自然导致的结果（thus/causing），则改用 doing',
        ],
      },
    ],
    pitfalls:
      '不定式作后置定语修饰不及物动词时漏掉介词（如误写 a chair to sit，应为 to sit on）；误把 so as to 放在句首。',
  },
  {
    id: 'eng_b3_ed_adv_oc',
    name: '过去分词作状语与宾补',
    grade: 1,
    book: '必修第三册',
    chapter: 'Unit 3 The world online',
    logicTrack: '非谓语动词与三大从句',
    logicOrder: 7,
    prereqIds: ['eng_b2_participle_attr_pred', 'eng_b3_ing_adv_oc'],
    concepts:
      '过去分词（done）作状语可表时间、原因、条件、让步或伴随，其逻辑主语与主句主语为被动或已完成状态关系，常可保留连词（when/while/if/unless/though + done）。作宾补常接在 have/get/make/keep/leave/find/see 等动词后，表“让/发现某物被……”。',
    formulas: [
      'Done / (When/If/Unless/Although +) done, S + V（被动/状态状语）',
      '固定短语状语: Faced with / Lost in / Absorbed in / Located in / Compared with / Given that...',
      'have/get/make/find + O + done（使/让宾语被处理，如 have my hair cut, make myself understood）',
    ],
    solvingMethods: [
      {
        title: '连词省略还原检验法',
        trigger: '看到 When/If/Though/Once/Unless 后直接跟动词提示词且无主语',
        steps: [
          '将主句主语和对应 be 动词补回连词后，组成完整状语从句',
          '若补回后应为被动语态（如 When it is seen from the hill），删去主语+be，保留 done',
          '若补回后为主动进行（如 While she was walking），则保留 doing',
        ],
      },
      {
        title: '系表固化短语秒杀法',
        trigger: '句首出现 be absorbed in / be lost in / be faced with / be devoted to 等转化而来的提示词',
        steps: [
          '回忆原型短语是否带 be + done + 介词结构（如 be located in, be buried in, be addicted to）',
          '在作状语时去掉 be 动词，直接用过去分词形式开头（如 Faced with challenges / Facing challenges 二选一留意是否带 with）',
          '注意核查句中有无介词：有介词多用 done（Compared with...），无介词看逻辑主动还是被动（Comparing A with B...）',
        ],
      },
    ],
    pitfalls:
      '混淆 Faced with（有 with 用过去分词）与 Facing（无 with 用现在分词）；在 make oneself understood 中误用 understand。',
  },
  {
    id: 'eng_b3_read_main_idea',
    name: '阅读理解主旨大意与标题选择',
    grade: 1,
    book: '必修第三册',
    chapter: 'Unit 3 The world online · Reading',
    logicTrack: '阅读理解与七选五主线',
    logicOrder: 3,
    prereqIds: ['eng_b1_read_detail', 'eng_b2_read_word_guess'],
    concepts:
      '主旨大意题与最佳标题题考查从语篇整体高度提炼中心思想的能力。英文议论文/说明文常见“总—分”或“总—分—总”结构，高频核心信息往往出现在首段转折后、各段主题句及末段总结处。',
    formulas: [
      '最佳标题三原则: 概括性(覆盖全文非局部) + 精准性(不扩大不过度) + 醒目性(常含核心高频词)',
      '主旨公式: 主题词（各段高频复现）+ 作者核心观点/动作（首尾段总结）',
    ],
    solvingMethods: [
      {
        title: '串读首尾句提纲法',
        trigger: '题目询问 main idea / mainly about / best title / purpose of the passage',
        steps: [
          '跳过具体数据、人名与案例，依次只读首段、每段首句（若有 however/but 则读转折后）及末段',
          '圈出在多数段落反复出现的核心名词/概念（即高频主题词）',
          '把各段主干串联成一句话，与四个选项比对“覆盖范围最准确的一项”',
        ],
      },
      {
        title: '“以偏概全 / 过大过宽”双向裁剪法',
        trigger: '多个选项都提到了文中关键词，难以选定最佳标题',
        steps: [
          '划出每个选项的修饰限制语，逐一检测其覆盖了文中哪几段',
          '只对应某一段或某个例子的项直接标记“以偏概全”排除',
          '脱离本文核心议题、范围漫无边际的项标记“范围过大”排除，保留精准贴合主干的标题',
        ],
      },
    ],
    pitfalls:
      '被首段引入趣闻或某个生动案例误导，选了“局部细节”作标题；忽视文章后半部分的转折（如从介绍现象转为强调解决方案/反思危害）。',
  },
  {
    id: 'eng_b3_seven_from_five',
    name: '七选五段首/段中/段尾逻辑衔接',
    grade: 1,
    book: '必修第三册',
    chapter: 'Unit 4 Scientists who changed the world',
    logicTrack: '阅读理解与七选五主线',
    logicOrder: 4,
    prereqIds: ['eng_b3_read_main_idea'],
    concepts:
      '七选五（5 题，12.5 分）本质是考查语篇连贯（coherence）与衔接（cohesion）。依据设空位置可分为段首（主题句/小标题）、段中（承上启下/细节解释/逻辑转折）与段尾（总结/过渡到下一段），主要通过词汇复现、代词指代及逻辑连接词三大纽带锁定答案。',
    formulas: [
      '三大纽带: 词汇复现（原词/同义/反义/上下义）+ 代词指代（this/these/they/such/it）+ 逻辑路标（however/therefore/besides/instead）',
      '设空功能: 段首(概括本段或承上) | 段中(衔接上下句逻辑) | 段尾(收束本段或引出下文)',
    ],
    solvingMethods: [
      {
        title: '选项特征预分类法',
        trigger: '开始做七选五之前，避免盲目逐空硬套',
        steps: [
          '先通读 7 个选项，划出每项中的核心关键词、代词（it/they/such）及连接词（however/for example/therefore）',
          '若出现短小祈使句或名词短语，标记为“小标题候选”；若含总结词（in short/all in all），标记为“段尾候选”',
          '带着这些标记去读文章，先易后难（优先解决小标题及强逻辑代词空），缩小剩余范围',
        ],
      },
      {
        title: '“瞻前顾后”三线咬合法',
        trigger: '攻克段中或段尾易混空',
        steps: [
          '重点精读空前一句末尾与空后一句开头，找出主语变化及情感正负向',
          '验证选项是否既能承接上句（代词有明确先行指代、语义无断层），又能自然引出下句',
          '全部选完后把答案代入原文快速通读一遍，警惕同一话题复现词误导的“伪匹配”',
        ],
      },
    ],
    pitfalls:
      '仅因选项与空前句有一个相同名词就急忙填入，忽视了它和空后句的逻辑冲突或代词无指代对象；遇到长段落小标题未对齐全篇其余小标题的句式结构（如全是祈使句或全是 -ing 短语）。',
  },

  // ==================== 选择性必修第一册 (Grade 2, Part 1) ====================
  {
    id: 'eng_xb1_infinitive_subj_pred',
    name: '动词不定式作主语与表语',
    grade: 2,
    book: '选择性必修第一册',
    chapter: 'Unit 1 Food matters',
    logicTrack: '非谓语动词与三大从句',
    logicOrder: 8,
    prereqIds: ['eng_b3_infinitive_attr_adv'],
    concepts:
      '动词不定式（to do）作主语表示具体、一次性或将来的动作，常见形式为 It is + adj./n. + (for/of sb.) to do sth.（it 作形式主语）。作表语位于系动词后，说明主语的具体内容、目标或将要做的事；当主语含 do 时，表语不定式常可省略 to。',
    formulas: [
      'It is + adj. (修饰物: important/easy/necessary) + for sb. + to do sth.',
      'It is + adj. (修饰人品质: kind/wise/foolish/brave) + of sb. + to do sth.',
      'What/All + S + do/did + is/was + (to) do sth. | S + purpose/goal/dream + is + to do sth.',
    ],
    solvingMethods: [
      {
        title: 'for/of 逻辑主语判定法',
        trigger: '出现 It is + adj. + ___ + sb. to do sth. 结构',
        steps: [
          '抽离句子检验“sb. is + adj.”在语义上是否合乎逻辑',
          '若通顺（评价人的性格或品质，如 kind, generous, rude, clever），填 of',
          '若不通顺（评价做这件事本身的难度或意义，如 possible, hard, crucial, essential），填 for',
        ],
      },
      {
        title: 'doing 与 to do 主表语区分法',
        trigger: '句首主语位置或 be 动词后表语位置给出动词提示词',
        steps: [
          '辨别动作性质：抽象、一般性、习惯性行为（如 Swimming is good）用 doing',
          '具体、某一次、未来目的/计划（如 My dream is to become..., To finish it today is hard）用 to do',
          '检查是否命中句型 It is no use/good/point doing sth.（此固定搭配只能用 doing）',
        ],
      },
    ],
    pitfalls:
      '在 It is + adj. + of/for sb. to do 结构中误用介词；忽略 It takes sb. some time to do sth. 及 It is no use/good doing sth. 固定搭配的区别。',
  },
  {
    id: 'eng_xb1_nonfinite_tense_voice',
    name: '非谓语动词的时态与语态变化',
    grade: 2,
    book: '选择性必修第一册',
    chapter: 'Unit 2 The universal language',
    logicTrack: '非谓语动词与三大从句',
    logicOrder: 9,
    prereqIds: ['eng_b3_ing_adv_oc', 'eng_b3_ed_adv_oc', 'eng_xb1_infinitive_subj_pred'],
    concepts:
      '非谓语动词不仅区分三大类别（to do / doing / done），还存在相对于谓语动词的“时间差”和“主动/被动”变化：进行被动 being done、完成主动 having done、完成被动 having been done、不定式被动 to be done 及不定式完成 to have done。',
    formulas: [
      'to do 家族: to do (将来主动) | to be done (将来被动) | to have done (先于谓语完成主动) | to have been done (先于谓语被动)',
      'doing 家族: doing (同时主动) | being done (正在被动) | having done (先于谓语主动) | having been done (先于谓语被动)',
    ],
    solvingMethods: [
      {
        title: '非谓语“三维坐标”矩阵法',
        trigger: '复杂语法填空中提示动词，明显非谓语且涉及完成或被动含义',
        steps: [
          '第一维（句法功能）：根据位置及搭配确定属于不定式还是分词/动名词家族',
          '第二维（主被动）：找准逻辑主语，判定是主动执行还是被动承受',
          '第三维（相对时间）：比较该动作与主句谓语的先后——“正被进行”选 being done，“将被执行”选 to be done，“先已发生”选 having (been) done 或 to have (been) done',
        ],
      },
      {
        title: '“reported/said/believed to”速判法',
        trigger: '遇到 sb./sth. is said/reported/believed/known/considered + 提示动词',
        steps: [
          '判断动作与 is said 的时间关系：若同时进行/一般状态，用 to do / to be doing',
          '若动作发生在报道/认为之前（常带标志词 already/before/previously/in 1990），必须用 to have done（主动）或 to have been done（被动）',
          '若为将来计划，用 to do / to be done',
        ],
      },
    ],
    pitfalls:
      '遇到正在被建（being built）与已经建完（built）、将要被建（to be built）混用；忽视介词后也可以接动名词的被动形式（如 without being noticed）。',
  },
  {
    id: 'eng_xb1_prep_rel_pron',
    name: '介词+关系代词定语从句',
    grade: 2,
    book: '选择性必修第一册',
    chapter: 'Unit 3 The art of painting',
    logicTrack: '非谓语动词与三大从句',
    logicOrder: 10,
    prereqIds: ['eng_b1_rel_clause_pron', 'eng_b3_nonrestr_rel'],
    concepts:
      '“介词 + 关系代词”引导的定语从句中，关系代词指物只能用 which，指人只能用 whom（严禁使用 that 或 who）。介词的选择取决于三要素：从句谓语动词的固定搭配、先行词自身的习惯搭配以及句子表达的具体逻辑意义。',
    formulas: [
      '先行词(物) + prep. + which + 完整从句 | 先行词(人) + prep. + whom + 完整从句',
      '数量/不定代词 + of + which/whom（如 some/none/all/both/neither/two of whom/which）',
      'whose + 名词 = the + 名词 + of which/whom = of which/whom + the + 名词',
    ],
    solvingMethods: [
      {
        title: '三源定介词法',
        trigger: '空格为“介词 + which/whom”结构中的介词空',
        steps: [
          '查从句动词/形容词搭配：将先行词放回从句末尾，看动词习惯接什么介词（如 depend on, be proud of, focus on）',
          '查先行词固定搭配：如 in this way -> in which, on that occasion -> on which, for this reason -> for which',
          '查语义逻辑：若无固定搭配，按时间、地点、方式、工具、所属关系（of）选最精准介词',
        ],
      },
      {
        title: '固定动词短语不可拆分检验法',
        trigger: '判断介词能否提前到关系代词之前',
        steps: [
          '辨认从句动词是否为不可拆分的短语动词（look for, look after, take care of, come across, put up with）',
          '不可拆分的短语必须保留介词在动词后面，不可提前写成 *for which I am looking',
          '若能正常拆分且搭配独立，则介词提前后改用 which/whom',
        ],
      },
    ],
    pitfalls:
      '在介词后误用 that 或 who（如 *in that 引导定语从句是错误的，应为 in which）；拆分 look after / care for 等固定短语导致语意怪异。',
  },
  {
    id: 'eng_xb1_read_inference',
    name: '阅读理解推理判断与作者态度',
    grade: 2,
    book: '选择性必修第一册',
    chapter: 'Unit 3 The art of painting · Reading',
    logicTrack: '阅读理解与七选五主线',
    logicOrder: 5,
    prereqIds: ['eng_b2_read_word_guess', 'eng_b3_read_main_idea'],
    concepts:
      '推理判断题（infer/imply/suggest/conclude）要求基于原文事实做“向前一步”的合理推导，既不能是原文的字面复述，也不能脱离文本过度脑补。作者态度题重点抓情绪形容词、副词、转折词与褒贬倾向。',
    formulas: [
      '推理铁律: 有据可依（立足原文事实）+ 适度延伸（拒绝过度推断与常识替代）',
      '高频态度词: positive/supportive/favorable/approving (支持) | objective/neutral (客观) | critical/skeptical/doubtful/cautious (质疑/批评)',
      '高频干扰态度词（多排除）: indifferent/unconcerned (漠不关心) | ambiguous (模棱两可) | prejudiced (有偏见)',
    ],
    solvingMethods: [
      {
        title: '“事实—隐含”一跳推理法',
        trigger: '题干含 infer, imply, learn from, probably, most likely, author\'s attitude',
        steps: [
          '定位题干涉及的段落或细节，区分哪些是“字面已说”，哪些是“合理暗示”',
          '剔除直接照搬原文原话（非推断）以及偷换/夸大原文范围（过度推断）的选项',
          '优先选出与原文逻辑高度一致、用词留有余地（常含 may/might/probably/likely）的项',
        ],
      },
      {
        title: '感情色彩词与转折扫描法',
        trigger: '题干询问作者对某现象、研究或人物的态度（attitude/tone）',
        steps: [
          '快速圈画文中带感情色彩的形容词/副词（remarkably, sadly, promising, questionable, fortunately）',
          '关注作者是否给出双面论证：只陈述数据与正反观点不表态为 objective；肯定后接 however 批评则看转折后的真实立场',
          '区分“作者本人态度”与“文中受访专家/他人态度”，防止张冠李戴',
        ],
      },
    ],
    pitfalls:
      '把自己的主观常识强加给作者；在态度题中误选 indifferent（若漠不关心就不会写文章论述）或把文中引用反方观点误当作者态度。',
  },
  {
    id: 'eng_xb1_cloze_recurrence',
    name: '完形填空词汇复现与语境逻辑',
    grade: 2,
    book: '选择性必修第一册',
    chapter: 'Unit 4 Exploring poetry',
    logicTrack: '完形填空与语法填空',
    logicOrder: 1,
    prereqIds: ['eng_b1_art_pron_prep', 'eng_b1_read_detail'],
    concepts:
      '江苏新高考完形填空（15 题，15 分）以记叙文与夹叙夹议文为主，考查学生在真实语境中综合运用实词（动词、名词、形容词、副词）的能力。解题核心在于“上下文线索闭环”：利用原词复现、同义/近义复现、反义对比及因果/转折逻辑锁定唯一最佳项。',
    formulas: [
      '词汇复现网: 原词重现 / 同义改写 / 反义衬托 / 上下义词包含（如 dog -> pet -> animal）',
      '逻辑纽带: 顺承(and/besides/then) | 转折(but/however/yet) | 因果(so/because/thus) | 让步(though/despite)',
    ],
    solvingMethods: [
      {
        title: '三遍成文做题流程法',
        trigger: '完形填空避免“读一句填一空”导致的断章取义',
        steps: [
          '首遍跳空速读（约 2 分钟）：抓牢首句（通常不设空）与尾段升华句，理清人物、事件脉络及结局走向',
          '二遍逻辑精填：边读边画“复现线索词”，先填有明确上/下文呼应的确定空，跳过纠结空',
          '三遍代入回查：重点复查跳过空和动词/形容词情感一致性，确保全文语义连贯、无逻辑硬伤',
        ],
      },
      {
        title: '“微语境”复现回溯法',
        trigger: '四个选项词义都看似能放进单句中，无法凭感觉选择',
        steps: [
          '把视线扩大到空前两句与空后两句，寻找是否出现过同源概念、动作结果或反义参照词',
          '检查动宾搭配习惯与主语发出者特征（动作必须符合人物性格与当时处境）',
          '记住黄金法则：完形填空绝大多数答案都能在文中找到另一处“明示或暗示”的照应词',
        ],
      },
    ],
    pitfalls:
      '忽视首句背景设定直接硬做；遇到纠结空长时间消耗时间，导致后面阅读与写作没时间完成；把纯中文搭配直译套用进英文固定搭配。',
  },
  {
    id: 'eng_xb1_app_report_speech',
    name: '应用文（活动报道/通知/演讲稿）高分模板',
    grade: 2,
    book: '选择性必修第一册',
    chapter: 'Unit 4 Exploring poetry · Integrated Skills',
    logicTrack: '应用文与读后续写',
    logicOrder: 2,
    prereqIds: ['eng_b2_app_letters'],
    concepts:
      '除书信外，新高考应用文高频考查新闻/活动报道（Report）、书面通知（Notice）和演讲稿（Speech）。三者体裁格式鲜明：报道重在“过去时态 + 5W1H + 活动反响”；通知重在“标题醒目 + 要素精准 + 祈使呼吁”；演讲稿重在“称呼开场 + 互动号召 + 情感升华”。',
    formulas: [
      '报道: In order to..., our school held... last Friday. / Exhausted as we were, everyone benefited greatly from... / It turned out to be a huge success.',
      '通知: Aimed at..., the event will be held at... on... / Anyone interested is welcome to sign up at... before... / Don\'t miss the chance!',
      '演讲稿: Good morning, everyone! It\'s my great honor to share with you my views on... / Thank you for your listening!',
    ],
    solvingMethods: [
      {
        title: '文体格式与时态一键切换法',
        trigger: '题目要求写校园新闻报道、英文通知或主题演讲稿',
        steps: [
          '报道：可加简洁标题（居中），主体全用一般过去时，结尾必写“意义/反响/评价”',
          '通知：顶部居中写 NOTICE，右下角写发布组织与日期（如 Student Union），主体用一般将来时，交代时间/地点/对象/报名方式',
          '演讲稿：首行写称呼（Ladies and gentlemen / Dear fellow students），多用第一/二人称与设问增强现场互动感，结尾致谢',
        ],
      },
      {
        title: '“过程—亮点—收获”报道扩写公式',
        trigger: '报道类题目要求写清活动过程，容易变成枯燥流水账',
        steps: [
          '时间目的句：用 Aimed at / To enrich... 作状语合并活动目的、时间、地点与参与者',
          '过程细节句：按“先……后……”选 2 个最具画面感的环节，搭配分词或定语从句描写现场氛围',
          '升华反响句：用学生或师生的积极评价收尾（如 Not only did it..., but it also...）',
        ],
      },
    ],
    pitfalls:
      '新闻报道忘记使用过去时或写成了邀请函；通知遗漏落款单位或报名截止时间；演讲稿写得像普通议论文，缺乏呼语和听众意识。',
  },

  // ==================== 选择性必修第二册 (Grade 2) ====================
  {
    id: 'eng_xb2_perf_cont',
    name: '过去完成进行时与现在完成进行时辨析',
    grade: 2,
    book: '选择性必修第二册',
    chapter: 'Unit 1 The mass media',
    logicTrack: '词法、时态与语态主线',
    logicOrder: 8,
    prereqIds: ['eng_b2_perfect_tenses'],
    concepts:
      '现在完成进行时（have/has been doing）表示动作从过去持续到现在，可能刚停（留下明显痕迹）或仍在继续，带强烈持续性或感情色彩；过去完成进行时（had been doing）表示在过去某时刻之前一直在进行的持续动作。',
    formulas: [
      '现在完成进行时: have/has been + doing（标志: all morning/day, for hours, lately, recently）',
      '过去完成进行时: had been + doing（锚点在过去，如 By the time he arrived, I had been waiting for two hours）',
      '核心对比: have done (侧重完成的结果/次数) vs. have been doing (侧重动作本身的持续与反复)',
    ],
    solvingMethods: [
      {
        title: '“结果次数 vs. 持续痕迹”二选一法',
        trigger: '语境涉及从过去持续的动作，需区分完成时与完成进行时',
        steps: [
          '检查句中是否强调“完成了多少次/数量结果”（如 written three emails）——有具体完成次数，必用完成时 have/had done',
          '若强调“一直在做且未强调完成”、带有时间长度（all afternoon / for the past two hours）或明显身体/现场痕迹（如 Your eyes are red — have you been crying?），优先用完成进行时',
          '再核查参照锚点在“现在”还是“过去”，最终敲定 have/has been doing 还是 had been doing',
        ],
      },
      {
        title: '状态动词禁区过滤法',
        trigger: '提示动词为 know, like, love, own, possess, believe, exist, belong 等',
        steps: [
          '先判断动词是否属于不可用于进行时的静态动词',
          '即便句中出现 all my life / for ten years 等强持续标志，静态动词也不写 have been knowing',
          '直接降级为现在完成时（have known）或过去完成时（had known）',
        ],
      },
    ],
    pitfalls:
      '在带具体数字次数（three times, five pages）的句子里误用完成进行时；将静态动词强行写成 have been knowing / had been belonging。',
  },
  {
    id: 'eng_xb2_obj_pred_clause',
    name: '宾语从句与表语从句',
    grade: 2,
    book: '选择性必修第二册',
    chapter: 'Unit 2 Sports culture',
    logicTrack: '非谓语动词与三大从句',
    logicOrder: 11,
    prereqIds: ['eng_b1_sentence_patterns', 'eng_b1_rel_clause_pron'],
    concepts:
      '宾语从句置于及物动词、介词或某些形容词（sure/afraid/glad）后；表语从句置于系动词（be/seem/remain/look/sound）后。连接词分三类：从属连词（that, whether/if, because, as if）、连接代词（what, who, which, whose, whatever）与连接副词（when, where, why, how）。',
    formulas: [
      '宾语从句: S + V (think/know/wonder/suggest/insist) + that/whether/wh- + 陈述语序',
      '表语从句: The reason why... is that... | That is why (+ 结果) / That is because (+ 原因)',
      '介词宾语从句: prep. + what/whether/wh-（通常不能接 if 或 that，except/in that 除外）',
    ],
    solvingMethods: [
      {
        title: '“缺啥补啥”名词性从句选词法',
        trigger: '动词/介词/系动词后接从句，且引导词处设空',
        steps: [
          '保持陈述句语序，遮住引导词检查从句主谓宾（表）是否完整',
          '若从句完整且语义确定（“……这一事实”），填 that（宾从可省，表从不可省）；若语义不确定（“是否”），表从/介宾从只用 whether，动宾从 whether/if 均可',
          '若从句缺主语/宾语/表语且指物或事，首选 what；若缺时间/地点/方式/原因状语，按语义填 when/where/how/why',
        ],
      },
      {
        title: 'why / because / that 表语从句辨析法',
        trigger: '看到 That/This is ___ ... 或 The reason is ___ ...',
        steps: [
          '若主语是 The reason (why...)，后面系动词接表语从句必须填 that（严禁填 because）',
          '若主语是 This/That/It，看后面是“结果”还是“原因”：引出结果用 why，引出原因用 because',
          '若句型为 It is/seems/looks as if/though...，表示“好像/似乎”',
        ],
      },
    ],
    pitfalls:
      '写出 *The reason why he was late is because...（正确为 that）；在介词或表语从句中误用 if 表“是否”（必须用 whether）；在宾语从句中保留疑问倒装语序。',
  },
  {
    id: 'eng_xb2_subj_appos_clause',
    name: '主语从句与同位语从句',
    grade: 2,
    book: '选择性必修第二册',
    chapter: 'Unit 3 Fit for life',
    logicTrack: '非谓语动词与三大从句',
    logicOrder: 12,
    prereqIds: ['eng_xb2_obj_pred_clause'],
    concepts:
      '主语从句在句中充当主语，常用 it 作形式主语后置长从句（如 It is clear/reported/no wonder that...）；同位语从句紧跟在抽象名词（news, fact, idea, belief, doubt, hope, promise, suggestion, truth, evidence）之后，解释说明该名词的具体内容。',
    formulas: [
      '形式主语: It is + adj./n./done (clear/important/a pity/said/reported) + that + 完整句子',
      'What 主语从句: What matters most / What surprises me is that...（what 在从句中作成分且表“……的事”）',
      '同位语从句: abstract noun (fact/news/idea/belief/doubt) + that (不作成分，不可省略) + 完整句子',
    ],
    solvingMethods: [
      {
        title: '“that 与 what”主语从句一键分辨法',
        trigger: '句首设空引导主语从句，常见于语法填空无提示词空',
        steps: [
          '找到整句的真正主句谓语（通常是第二个谓语动词），锁定主语从句范围',
          '检验主语从句内部是否完整：若主谓宾齐全、不缺任何名词成分，直接填 That（不可省略）',
          '若从句缺少主语、宾语或表语，且翻译为“……的东西/事情”，直接填 What',
        ],
      },
      {
        title: '“是否” doubt 肯定否定分流法',
        trigger: '遇到 doubt 引导宾语从句或同位语从句',
        steps: [
          '看主句含义：在否定句或疑问句中（There is no doubt ___... / I don\'t doubt ___...），锁定 that',
          '在肯定句中（There is some doubt ___... / I doubt ___...），表示“不确定是否”，同位语从句必须填 whether',
          '牢记句首引导主语从句表达“是否”时，只能用 Whether，严禁使用 If',
        ],
      },
    ],
    pitfalls:
      '主语从句位于句首时漏填 That（只有宾语从句的 that 才能省略）或误用 If；把同位语从句误认为定语从句而乱填 which。',
  },
  {
    id: 'eng_xb2_noun_vs_rel',
    name: '名词性从句与定语从句易混辨析',
    grade: 2,
    book: '选择性必修第二册',
    chapter: 'Unit 3 Fit for life · Grammar & Usage',
    logicTrack: '非谓语动词与三大从句',
    logicOrder: 13,
    prereqIds: ['eng_b3_nonrestr_rel', 'eng_xb2_subj_appos_clause'],
    concepts:
      '江苏新高考语法填空高频难点在于“长得极像”的两组对比：一是同位语从句 vs. 定语从句（that 作不作成分）；二是 what（名词性从句） vs. that/which（定语从句）；三是 it is...that（强调句） vs. 主语从句。判断核心永远是“看名词、查缺口、验还原”。',
    formulas: [
      '同位语从句 vs. 定语从句: the news that he won (that 不作成分，解释内容) vs. the news (that/which) he told me (that/which 作宾语，修饰限定)',
      'what vs. which/that: what = the thing(s) that/which（前面绝无先行词）',
      '疑问词 vs. -ever: who/what/which（含具体/未知疑问）vs. whoever/whatever/whichever（= anyone who / anything that，表“无论……”）',
    ],
    solvingMethods: [
      {
        title: '“先行词+成分”双检分流法',
        trigger: '空格前有名词且后面是从句，纠结填 that、which、what 还是 where/when',
        steps: [
          '看空前名词是否可代入从句中充当成分（如宾语/主语）：可代入则为定语从句，填关系代词（that/which/who）',
          '若从句完整且空前为抽象名词（news/fact/belief/idea），用“be 动词测试”：A is that B 通顺则为同位语从句，只填 that（不可用 which）',
          '若从句完整且空前为地点/时间/原因名词，则优先检测是否填关系副词 where/when/why',
        ],
      },
      {
        title: '“无先行词”排除法',
        trigger: '纠结空格该填 what 还是 which/that',
        steps: [
          '看空格前面的词：若前面是动词、介词、系动词或位于句首（无被修饰先行词），果断排除定语从句的 which/that',
          '检验后面从句是否缺主语/宾语/表语：缺且语义为“……的事物”，锁定 what',
          '若表“无论什么/任何人”（泛指无例外），升级为 whatever / whoever（注意区分引导状语从句 vs. 名词性从句）',
        ],
      },
    ],
    pitfalls:
      '在抽象名词后看到完整句子却错填 which（同位语从句不能用 which）；在定语从句先行词后误填 what（what 绝不能引导定语从句）。',
  },
  {
    id: 'eng_xb2_gap_given_words',
    name: '语法填空有提示词变形规律',
    grade: 2,
    book: '选择性必修第二册',
    chapter: 'Unit 4 Living with Technology',
    logicTrack: '完形填空与语法填空',
    logicOrder: 2,
    prereqIds: ['eng_b1_adj_adv_comp', 'eng_b2_passive_sva', 'eng_xb1_nonfinite_tense_voice'],
    concepts:
      '江苏新高考语法填空（10 空，15 分）中通常有 6–7 空为“有提示词”空。按提示词词性可归纳为四大命题轨道：动词（谓语时态语态主谓一致 vs. 非谓语 to do/doing/done vs. 词性转换）、名词（单复数、所有格、词性转换）、形容词/副词（词性转换、比较级/最高级、反义前缀）及代词（主/宾/物主/反身）。',
    formulas: [
      '动词四问: 谓语吗? -> 时态 / 语态 / 主谓一致 | 非谓语吗? -> to do / doing / done | 要变名词/形容词吗?',
      '名词三问: 可数吗? -> 变复数(注意不规则) | 表所属吗? -> -\'s | 要变形容词/动词吗?',
      '形副三问: 修饰谁? -> 形容词 vs. 副词 | 有比较/范围吗? -> -er/-est | 逻辑相反吗? -> un-/in-/im-/dis-',
    ],
    solvingMethods: [
      {
        title: '“先句法后词形”定位决策法',
        trigger: '看到括号内有提示词，避免不读完整句子就凭语感瞎变',
        steps: [
          '划出该空所在的整个句子（从大写开头到句号结束），圈出所有谓语动词与连词',
          '确定空格所充当的成分（主/谓/宾/表/定/状/补），先决定“要不要跨词性变换”',
          '同词性内部再做形态微调：动词查时态语态数或非谓语，名词查复数，形副查比较级/最高级',
        ],
      },
      {
        title: '高频构词后缀速查校验法',
        trigger: '提示词与所需词性不符（如动词变名词、名词变形容词）',
        steps: [
          '常见名词后缀：-tion/-sion/-ment/-ness/-ity/-ance/-ence/-al（如 survive -> survival, anxious -> anxiety）',
          '常见形容词后缀：-ful/-less/-ous/-able/-ible/-ive/-al/-ic（如 benefit -> beneficial, value -> valuable）',
          '注意拼写易错变形：true -> truly, simple -> simply, happy -> happiness, wide -> width, argue -> argument',
        ],
      },
    ],
    pitfalls:
      '句子缺谓语却填了非谓语（或已有谓语却填了第二个时态动词）；忘记双写辅音或去 e 规则（如 permitting, beginning, truly, writing）；漏掉名词复数和比较级变形。',
  },
  {
    id: 'eng_xb2_gap_blank_words',
    name: '语法填空无提示词虚词锁定',
    grade: 2,
    book: '选择性必修第二册',
    chapter: 'Unit 4 Living with Technology · Grammar & Usage',
    logicTrack: '完形填空与语法填空',
    logicOrder: 3,
    prereqIds: ['eng_b1_art_pron_prep', 'eng_xb1_prep_rel_pron', 'eng_xb2_noun_vs_rel'],
    concepts:
      '无提示词空（通常 3–4 空）范围高度收敛，仅覆盖四大虚词体系：冠词（a/an/the）、介词（in/on/at/to/for/with/of/as/by 等）、连词与从句引导词（and/but/or/so、定从/名从/状从连接词）以及少数代词/固定结构词（it/there/that/what）。',
    formulas: [
      '空 + 名词（缺限定）-> 冠词 a/an/the 或物主代词',
      '空 + 名词/代词/动名词（不缺主谓）-> 介词（优先查固定搭配）',
      '句子1 + 空 + 句子2（双谓语）-> 并列连词(and/but/or/so) 或三大从句引导词',
    ],
    solvingMethods: [
      {
        title: '“四维词池”逐一排除法',
        trigger: '遇到空白无括号提示词的语法填空题',
        steps: [
          '先数全句谓语动词个数（不含非谓语）：若有 2 个谓语却无连词，空格必为“并列连词或从句引导词”',
          '若句中只有 1 个谓语且空格后为名词短语：先看是否缺“冠词”（修饰单一可数或特指）还是缺“介词”（与前后构成动宾/介宾关系）',
          '若空格在主语或宾语位置且无名词紧跟，重点排查形式主语/宾语 it 或指代词',
        ],
      },
      {
        title: '固定句型直觉扫描法',
        trigger: '空格周围出现典型高考句型锚词',
        steps: [
          '看到 It is/was ... ___ ...（去掉结构仍完整）-> 强调句 that/who',
          '看到 so/such ... ___ ... -> 结果状语从句 that；看到 not ... until ... / neither ... nor ... / either ... or ...',
          '看到 the + 比较级 ..., ___ + 比较级 -> the；看到 ... more ... ___ -> than',
        ],
      },
    ],
    pitfalls:
      '忘了数谓语动词数量，导致该填连词或关系词时误填了介词（如在完整定语从句前错填 in 而不是 where/in which）；忽略句首字母必须大写。',
  },

  // ==================== 选择性必修第三册 (Grade 2) ====================
  {
    id: 'eng_xb3_adverbial_clause',
    name: '状语从句',
    grade: 2,
    book: '选择性必修第三册',
    chapter: 'Unit 1 Wish you were here',
    logicTrack: '非谓语动词与三大从句',
    logicOrder: 14,
    prereqIds: ['eng_b1_tense_simple_cont', 'eng_xb2_noun_vs_rel'],
    concepts:
      '状语从句修饰主句谓语或整个主句，按逻辑功能分为时间、地点、原因、条件、让步、目的、结果、方式与比较九大类。高考重难点在“精准语义逻辑判断”“主将从现”以及易混引导词辨析（when/while/as、unless、until、though/as 倒装让步、so/such...that）。',
    formulas: [
      '时间/条件高级连词: the moment/minute/instant, immediately/directly (= as soon as) | as long as, provided that, in case, once',
      '让步: although/though + 陈述语序 vs. n./adj./adv./v. + as/though + S + V（部分倒装）',
      '结果: so + adj./adv. + that | so + adj. + a/an + 单数名词 + that | such + a/an + adj. + 单数名词 + that',
    ],
    solvingMethods: [
      {
        title: '“翻译逻辑+时态”双核定位法',
        trigger: '两个完整句子之间设空，排除定语和名词性从句后',
        steps: [
          '通读前后两个分句，用中文快速理出关系（时间先后、转折让步、因果、条件假设、目的或结果）',
          '检查是否为“主将从现”（主句将来时，时间/条件从句用一般现在时）或“主祈从现”',
          '排除不能并用的中文习惯连词（because 不与 so 连用；although/though 不与 but 连用）',
        ],
      },
      {
        title: '易混高频连词对比法',
        trigger: '遇到 while/when/as、before/until、so/such...that 等高频考点',
        steps: [
          '区分 while（“当……时”后接持续动作 / “然而”表对比 / 句首表“尽管”）与 when（瞬间/持续均可，亦可表“这时突然”）',
          '区分 before 特殊译法（“还没来得及……就…… / 过了……才……”，如 It wasn\'t long before...）',
          '遇到 so/such，记住“名用 such，形副 so”；但名词前有 many/much/few/little（表数量）时仍用 so',
        ],
      },
    ],
    pitfalls:
      '出现 although...but 或 because...so 的中式双连词错误；把引导让步的 as（如 Child as he is...）的倒装规则弄反，或错在单数名词前多加冠词（as 提前时单数可数名词不加 a/an）。',
  },
  {
    id: 'eng_xb3_subjunctive_mood',
    name: '虚拟语气',
    grade: 2,
    book: '选择性必修第三册',
    chapter: 'Unit 2 Out of this world',
    logicTrack: '特殊句式与长难句剖析',
    logicOrder: 1,
    prereqIds: ['eng_b2_modal_verbs', 'eng_xb3_adverbial_clause'],
    concepts:
      '虚拟语气表达非真实的假设、愿望、建议或后悔，核心在于“动词形式向过去退一格”。重点覆盖三类：if 条件虚拟与含蓄虚拟（without/but for/otherwise）、suggest/insist/demand 等“一坚持二命令三建议四要求”宾语从句虚拟（(should) + 动词原形）、以及 wish / if only / as if / It is high time that... 句型。',
    formulas: [
      'if 虚拟: 现在(did/were -> would/could do) | 过去(had done -> would/could have done) | 将来(did/were to do/should do -> would/could do)',
      '建议要求类: insist/order/command/suggest/advise/propose/demand/request/require + that + (should) + V原',
      '固定句型: wish/if only + 过去(did/were)/过去完成(had done) | It is (high/about) time that + did/should do',
    ],
    solvingMethods: [
      {
        title: '时间锚点“退一格”口诀法',
        trigger: '句中含 if、wish、if only、without、but for、otherwise 或错综时间虚拟',
        steps: [
          '分别判断条件部分和主句结果部分各自指向“过去、现在还是将来”（警惕错综时间虚拟，如“过去没努力 -> 现在没成功”）',
          '与现在事实相反退一格用一般过去时（be 动词用 were）和 would do；与过去事实相反再退一格用 had done 和 would have done',
          '遇到 without / but for / otherwise 引出的含蓄虚拟，补全为“If it hadn\'t been for... / If it weren\'t for...”再定主句动词',
        ],
      },
      {
        title: 'suggest/insist 真假虚拟判别法',
        trigger: '动词 insist 或 suggest 引导宾语从句',
        steps: [
          '先翻译该词在句中的真实意思',
          'suggest 表“建议”、insist 表“坚持要求去做某事” -> 虚拟语气，填 (should) + 动词原形',
          'suggest 表“暗示、表明”、insist 表“坚持说（某种已发生事实）” -> 陈述语气，按实际时态填写（如 His smile suggested that he was satisfied）',
        ],
      },
    ],
    pitfalls:
      '混淆错综时间条件句（误把主句与从句强行写成同一时间虚拟）；把 suggest（“表明”）误用动词原形；在 It is high time that... 中漏用过去式或错用 had done。',
  },
  {
    id: 'eng_xb3_abs_with',
    name: '独立主格与 with 复合结构',
    grade: 2,
    book: '选择性必修第三册',
    chapter: 'Unit 2 Out of this world · Grammar & Usage',
    logicTrack: '特殊句式与长难句剖析',
    logicOrder: 2,
    prereqIds: ['eng_b3_ing_adv_oc', 'eng_b3_ed_adv_oc'],
    concepts:
      '当非谓语动词短语拥有自己独立的逻辑主语（与主句主语不同）时，就构成“独立主格结构”（名词/代词 + doing/done/to do/adj./adv./prep.）；若在前面加上介词 with，则构成“with 复合结构”，广泛用于描述伴随画面、原因条件和读后续写细节升格。',
    formulas: [
      '独立主格: N./Pron. + doing (主动) / done (被动或完成) / to do (将要发生) / adj./prep. phrase, S + V',
      'with 复合结构: with + O + doing / done / to do / adj. / adv. / prep. phrase',
      'There being + n. / Weather permitting / Time permitting（高频固定独立主格）',
    ],
    solvingMethods: [
      {
        title: '“去主看尾”双主语判别法',
        trigger: '逗号前有独立名词+动词提示词，逗号后为完整主句，且两处之间无连词',
        steps: [
          '确认两个部分的主语是否不同：不同且无连词连接，判定为独立主格（绝不可填谓语动词时态形式）',
          '只针对“小主语 + 提示动词”判断逻辑关系：主动进行用 doing，被动或已完成用 done，将来未发生用 to do',
          '若出现 There ___ (be) no bus, we walked home，因为无连词，须填 being（独立主格）而非 was',
        ],
      },
      {
        title: 'with 结构写作画面扩写三步法',
        trigger: '读后续写想升级人物神态、动作伴随或环境描写',
        steps: [
          '写出主句核心动作（如 She stood at the door）',
          '抓取同步发生的身体部位或环境元素作为 with 的宾语（her heart, tears, the wind, eyes）',
          '匹配分词/形容词/介词短语收尾（如 with tears rolling down her cheeks / with her hands clasped tightly / with the sun setting）',
        ],
      },
    ],
    pitfalls:
      '在独立主格中错填谓语动词（如 *Weather permits, we will go 应改为 Weather permitting）；with 宾补主动被动颠倒（如 *with all the work doing 应为 done）。',
  },
  {
    id: 'eng_xb3_inversion',
    name: '倒装句（部分倒装与完全倒装）',
    grade: 2,
    book: '选择性必修第三册',
    chapter: 'Unit 3 Back to the past',
    logicTrack: '特殊句式与长难句剖析',
    logicOrder: 3,
    prereqIds: ['eng_b1_sentence_patterns', 'eng_xb3_adverbial_clause'],
    concepts:
      '倒装分为完全倒装（谓语动词全部移至主语前）和部分倒装（助动词/情态动词/be 动词移至主语前）。在江苏新高考中，倒装既是语法/阅读理解长难句的解码钥匙，更是应用文与读后续写拔高句式的“得分利器”。',
    formulas: [
      '部分倒装: 否定/半否定词(Never/Seldom/Hardly/Little/Not only/By no means/In no way)置句首 + 助动词/情态/be + S + V',
      'Only + 状语(副词/介词短语/状语从句)置句首 + 助动词/情态/be + S + V（主句倒装，从句不倒装）',
      '完全倒装: Here/There/Out/In/Up/Down/Away 或方位介词短语置句首 + 谓语动词 + 名词主语（代词主语不倒装）',
    ],
    solvingMethods: [
      {
        title: '“倒装触发词”前置核验法',
        trigger: '句首出现否定副词、Only、So/Neither/Nor、方位介词短语或 Not until',
        steps: [
          '确定是否触发部分倒装：否定词/短语置句首或 Only + 状语置句首，主句需把助动词（do/does/did/have/had/will 等）提前',
          '检查特殊规则：Not only...but also... 只倒装前句；Not until + 从句/短语置句首，只倒装主句；Only + 主语不倒装',
          '处理完全倒装主谓一致：方位短语放句首时，真正主语在谓语后面（如 On the wall hang two paintings），谓语单复数随后面的名词主语走',
        ],
      },
      {
        title: '“Hardly...when / No sooner...than”时态绑定法',
        trigger: '看到 Hardly/Scarcely...when... 或 No sooner...than...（一……就……）',
        steps: [
          '否定词置句首时，前句强制使用“过去完成时部分倒装”（had + 主语 + done）',
          '后半句 when/than 引导的从句强制使用一般过去时（did）',
          '牢记固定搭配：Hardly/Scarcely 配 when，No sooner 配 than',
        ],
      },
    ],
    pitfalls:
      'Only 后面修饰的是主语（如 Only he knows the truth）却错误倒装；方位词置句首时主语是代词（如 Here comes he 错，应为 Here he comes）；混淆 Not only...but also 倒装位置。',
  },
  {
    id: 'eng_xb3_cont_plot_theme',
    name: '读后续写情节构思与主旨升华',
    grade: 2,
    book: '选择性必修第三册',
    chapter: 'Unit 4 Protecting our heritage sites',
    logicTrack: '应用文与读后续写',
    logicOrder: 3,
    prereqIds: ['eng_xb1_read_inference', 'eng_xb1_app_report_speech'],
    concepts:
      '江苏新高考读后续写（约 150 词，25 分）要求在读懂前文故事脉络、人物性格与情感基调的基础上，严格围绕两段首句展开合理、自然、积极向上的续写。构思遵循“读懂前文伏笔—双段起承转合—主旨自然升华”闭环。',
    formulas: [
      '构思五要素: Character (人物) + Conflict (矛盾) + Climax (高潮转折) + Resolution (解决) + Theme (正能量升华)',
      '两段分工: Para 1 (紧扣首句 + 冲突推进/行动尝试，末尾自然引出 Para 2 首句) | Para 2 (高潮化解 + 情感释放 + 点题升华)',
      '结尾升华句式: It was at that moment that I realized... / Never would I forget..., which taught me that...',
    ],
    solvingMethods: [
      {
        title: '“倒推逆向衔接”情节搭建法',
        trigger: '读完续写原文与两段首句，防止跑题或第一段写偏接不上第二段',
        steps: [
          '划出原文全部“伏笔要素”（关键物品、未完成的约定、反常细节、反复出现的情感词）',
          '盯紧两段首句中的主语切换与关键词：先定第二段如何“解决矛盾并收尾”，再倒推第一段结尾必须把人物带到哪一个场景或动作',
          '每段设计 3–4 个简洁动作链（A 发生 -> B 反应 -> C 推进），确保两段字数均衡（各约 75–85 词）',
        ],
      },
      {
        title: '“情感闭环+价值提炼”主题升华法',
        trigger: '第二段结尾空洞平淡或强行喊口号',
        steps: [
          '回看原文核心冲突（如误解->理解、自卑->自信、陌生冷漠->善意传递、放弃->坚持）',
          '先用具体画面收束情绪（一个拥抱、一次相视而笑、一缕阳光），避免生硬说教',
          '再顺势补 1 句轻巧感悟（可用倒装、强调句或定语从句），让故事落脚在亲情、成长、友谊或善意上',
        ],
      },
    ],
    pitfalls:
      '第一段直接把故事全部结局写完，导致第二段无话可写；忽视原文设定的人设和关键道具；写出违背主流价值观或过于离奇狗血的反转。',
  },
  {
    id: 'eng_xb3_cont_details',
    name: '读后续写“动作+心理+环境”细节描写升格',
    grade: 2,
    book: '选择性必修第三册',
    chapter: 'Unit 4 Protecting our heritage sites · Integrated Skills',
    logicTrack: '应用文与读后续写',
    logicOrder: 4,
    prereqIds: ['eng_b3_ing_adv_oc', 'eng_xb3_abs_with', 'eng_xb3_cont_plot_theme'],
    concepts:
      '读后续写高分的核心在于 “Show, don\'t tell”（用画面展示，而非贴形容词标签）。把平铺直叙的“I was very nervous/happy”升格为可感知的生理反应、微动作链、内心独白与环境烘托，并借助非谓语、with 复合结构、无灵主语等句式实现语言惊艳。',
    formulas: [
      '情绪无灵主语: A wave of relief/panic/warmth washed over sb. / Tears welled up in sb.\'s eyes.',
      '微动作三连链: V1, V2 and V3 | Doing A, S + V2, with + O + doing/done',
      '以景衬情: Warm sunlight streamed in through the window, lighting up... (喜) vs. The chilly wind howled outside, mirroring my gloomy mood. (悲)',
    ],
    solvingMethods: [
      {
        title: '“情绪标签 -> 生理+动作”替换升级法',
        trigger: '草稿中出现 very happy / very sad / very scared / very angry 等干瘪表达',
        steps: [
          '紧张/害怕：替换为 heart pounding wildly / palms sweating / frozen on the spot / throat tightening',
          '激动/喜悦：替换为 eyes sparkling with excitement / a bright smile spread across his face / jumped to his feet',
          '感动/内疚：替换为 a lump formed in her throat / cheeks flushing with embarrassment / lowered his head in silence',
        ],
      },
      {
        title: '“三句组合”镜头描写扩写模板',
        trigger: '需要拉长关键冲突场景或高潮时刻的感染力',
        steps: [
          '第 1 句（动作链）：用具体动词替代笼统动词（如盯用 glare/stare/gaze 代替 look，跑用 dash/rush/sprint 代替 run）',
          '第 2 句（对话/神态）：插入 1 句短小且贴合人设的直接引语，用分词作伴随动作（he whispered, his voice trembling）',
          '第 3 句（环境烘托）：用光线、声音、微风等感官细节呼应角色心理转折，形成电影镜头感',
        ],
      },
    ],
    pitfalls:
      '堆砌华丽但与情境不搭的“万能模板好词好句”（生硬套用会明显扣分）；长篇大论写景却忽略核心动作推进；直接引语标点符号与时态错误。',
  },

  // ==================== 选择性必修第四册 (Grade 2) ====================
  {
    id: 'eng_xb4_cleft_sentence',
    name: '强调句型（It is...that...）与易混结构辨析',
    grade: 2,
    book: '选择性必修第四册',
    chapter: 'Unit 1 Honesty and responsibility',
    logicTrack: '特殊句式与长难句剖析',
    logicOrder: 4,
    prereqIds: ['eng_xb2_subj_appos_clause', 'eng_xb2_noun_vs_rel'],
    concepts:
      '强调句型基本结构为 It is/was + 被强调部分 + that/who + 其余部分，可强调主语、宾语或状语（不能强调谓语，强调谓语用助动词 do/does/did）。与主语从句、定语从句及时间状语从句辨析的唯一金标准是“删去法”。',
    formulas: [
      '强调句: It is/was + 被强调成分 + that (人亦可用 who) + 句子其余部分',
      'not...until 强调句: It was not until + 时间点/从句 + that + 主句（注意主句不再倒装！）',
      '强调谓语: S + do/does/did + 动词原形（如 I do hope / She did tell me）',
    ],
    solvingMethods: [
      {
        title: '“去 It is/was...that...”黄金检验法',
        trigger: '看到 It is/was ... ___ ...，辨别是强调句、主语从句还是定语从句',
        steps: [
          '直接用手指遮盖或划掉 It is/was 和空格 that',
          '将剩余部分语序微调拼合：若语法完全完整、不缺任何成分且句意通顺，则是强调句，直接填 that（被强调对象为人时也可填 who）',
          '若残缺或不成立（如 It was midnight ___ he arrived 需补介词 at 才成立），则是状语从句或主语从句，填 when/that 等',
        ],
      },
      {
        title: '特殊疑问句强调变体还原法',
        trigger: '遇到 Who/What/When/Where + is/was it that + 陈述语序？',
        steps: [
          '识别该结构为强调句的特殊疑问形式',
          '先将其还原为陈述句：It is/was [疑问词] that + 其余部分',
          '按正常强调句规则检查空格应填 that、it 或陈述语序谓语动词',
        ],
      },
    ],
    pitfalls:
      '在强调时间/地点状语时误用 when/where（如 *It was in the park where we met 错，必须填 that）；在 It was not until...that 强调句中误把 that 后的主句也进行了倒装。',
  },
  {
    id: 'eng_xb4_ellipsis_subst',
    name: '省略与替代',
    grade: 2,
    book: '选择性必修第四册',
    chapter: 'Unit 2 Understanding each other',
    logicTrack: '特殊句式与长难句剖析',
    logicOrder: 5,
    prereqIds: ['eng_b1_art_pron_prep', 'eng_xb3_adverbial_clause'],
    concepts:
      '省略（Ellipsis）与替代（Substitution）是英语避免重复、提升行文凝练度的核心手段。重点考查：状语从句主语+be 省略、不定式保留 to 的省略（I\'d love to）、so/not/do so 的替代、以及 one/ones/that/those/it 在同类异物与同一物间的替代区分。',
    formulas: [
      '状从省略: When/While/If/Unless/Though + (S + be) + doing/done/adj.（前提: 从句主语与主句主语一致或为 it）',
      '替代三剑客: one (同类异物单数泛指) | that (同类异物特指单数或不可数) | those (同类异物特指复数) | it (同一物)',
      '肯定/否定句替代: I think/hope/suppose/believe so. vs. I hope/suppose not. | I don\'t think so.',
    ],
    solvingMethods: [
      {
        title: '“补全还原”验证法',
        trigger: '阅读长难句语义突然跳跃，或语法填空在连词后出现无主语非谓语',
        steps: [
          '把主句主语及对应时态的 be 动词（或动词原形）补回省略处',
          '检查补全后语义与主被动是否正确（如 If [it is] necessary, Unless [you are] invited）',
          '遇不定式符号 to 结尾时（如 wanted to / tried not to），注意若被省部分含 be 或 have been，须保留 be / have been',
        ],
      },
      {
        title: '同类替代精准锁词法',
        trigger: '对比语境中需要指代前文出现过的名词（如气候、人口、书本、方法）',
        steps: [
          '先判是不是“同一个实体”：是 -> 填 it / they / them',
          '若为“同一种类的另一个”：先看单复数与可数性——不可数或单数后带 of/定语修饰（如 The population of China is larger than ___ of Japan）-> 必填 that',
          '复数且带后置修饰（如 students -> ___ who study hard）-> 填 those；单数可数泛指 -> 填 one',
        ],
      },
    ],
    pitfalls:
      '把不可数名词（weather, population, milk）的同类比较误用 one 替代（应为 that）；在否定回答“我希望不会”时错写 *I don\'t hope so（正确为 I hope not）。',
  },
  {
    id: 'eng_xb4_long_sentence',
    name: '长难句三步拆解法',
    grade: 2,
    book: '选择性必修第四册',
    chapter: 'Unit 2 Understanding each other · Extended Reading',
    logicTrack: '特殊句式与长难句剖析',
    logicOrder: 6,
    prereqIds: ['eng_xb2_noun_vs_rel', 'eng_xb3_inversion', 'eng_xb4_cleft_sentence'],
    concepts:
      '高考阅读 C/D 篇及说明/议论文常出现 35–60 词的多层嵌套长难句，其复杂性主要来自“三层干扰壳”：插入语/同位语、长介词短语/非谓语定状语、多层从句嵌套。通过去壳找主干、断句理层级、调整语序顺译即可秒解。',
    formulas: [
      '三步链路: 括号去修饰（找标点/介词/非谓语）-> 划主干谓语（确定核心 SVO/SVP）-> 层层回填顺译',
      '断句路标: 从句引导词(that/which/who/where/when/because/although) | 标点(逗号/破折号/冒号) | 并列连词(and/but/or)',
    ],
    solvingMethods: [
      {
        title: '“括号剥离”找主干法',
        trigger: '阅读理解遇到超过三行、读到后面忘了前面的长难句',
        steps: [
          '第一遍扫标点与路标词：用括号括起双逗号/破折号之间的插入语与同位语，以及介词短语（in/of/with/through...）',
          '第二遍标出所有从属连词与引导词，区分非谓语动词与核心谓语动词，锁定全句唯一主干（谁 + 干了啥）',
          '第三遍先读懂主干大意，再把括号里的定语、状语与从句信息逐层挂载还原',
        ],
      },
      {
        title: '特殊句式解码还原法',
        trigger: '长难句中出现倒装、强调、省略或形式主语/宾语 it，按语序硬读读不通',
        steps: [
          '遇到 It is...that... 结构先去壳读取重点强调信息',
          '遇到倒装句（如 Not until.../So...that.../介词短语前置）在心中快速恢复“主语 + 谓语”正常语序',
          '遇到指代长从句的 it（make it possible for sb. to do...），先跳过读后半句真正内容再回填译出',
        ],
      },
    ],
    pitfalls:
      '从左到右逐词硬译，把修饰成分的动词误认作全句谓语动词；忽视双破折号或双逗号包裹的同位语跨度，导致主谓断层。',
  },
  {
    id: 'eng_xb4_cloze_emotion_poly',
    name: '完形填空情感主线与熟词生义突破',
    grade: 2,
    book: '选择性必修第四册',
    chapter: 'Unit 3 Careers and skills',
    logicTrack: '完形填空与语法填空',
    logicOrder: 4,
    prereqIds: ['eng_xb1_cloze_recurrence'],
    concepts:
      '高阶完形填空往往通过“情感态度曲线”（如低谷压抑 -> 转折契机 -> 积极释放）串联全文形容词/副词/心理动词，同时大量考查高频基础词的“熟词生义”（如 address, approach, cover, spare, deliver, strike, spring, mean）。',
    formulas: [
      '记叙文情绪曲线: 负向困境(frustrated/helpless/anxious) -> 关键转折(however/unexpectedly) -> 正向升华(grateful/relieved/determined)',
      '高频熟词生义示例: address (处理/演讲) | deliver (发表/兑现/解救) | cover (涵盖/行走距离/报道) | strike (突然想到/袭击) | spare (抽出/饶恕/多余的)',
    ],
    solvingMethods: [
      {
        title: '情感正负极性标记法',
        trigger: '完形选项为四个情绪形容词、副词或评价动词，容易选反倾向',
        steps: [
          '在文章旁快速标注“+”（积极）和“-”（消极）情感拐点，重点圈出 but/however/yet/instead',
          '判断当前设空处于转折前还是转折后，直接排除极性相反的 2–3 个选项',
          '在同极性剩余项中，按程度轻重与动作主体精准锁定（如 nervous vs. terrified）',
        ],
      },
      {
        title: '熟词生义“词性+宾语”破译法',
        trigger: '四个选项中有一个极熟的词放在句里按常见义“完全讲不通”',
        steps: [
          '切勿因“按常见义不通顺”就第一时间排除该熟词——这恰恰可能是高考专门设定的熟词生义答案',
          '结合它后面所跟的宾语或介词搭配反推合理动作义（如 weather the storm = 渡过难关；bridge the gap = 弥合差距）',
          '平时按“动作画面”而非死背单一中文释义整理高频熟词（如 picture 想象, shoulder 承担, fuel 加剧）',
        ],
      },
    ],
    pitfalls:
      '盲目排除自己以为“只知道一种意思”的熟词，错选了看似高大上但逻辑跑偏的生僻词；忽略故事高潮前后人物态度的微妙转变。',
  },
  {
    id: 'eng_xb4_app_chart_proposal',
    name: '应用文（图表作文/投稿/倡议书）高分升级',
    grade: 2,
    book: '选择性必修第四册',
    chapter: 'Unit 3 Careers and skills · Integrated Skills',
    logicTrack: '应用文与读后续写',
    logicOrder: 5,
    prereqIds: ['eng_xb1_app_report_speech'],
    concepts:
      '近几年江苏及新高考Ⅰ卷应用文趋势愈发开放、贴近生活，常出现“图表分析+观点建议”“向校报投稿/分享经历”和“环保/健康倡议书”。写作关键是把客观数据/现象自然转化为观点原因，再给出切实可行的行动呼吁。',
    formulas: [
      '图表描述: As is clearly shown in the chart, the percentage of... rose sharply from... to..., while... remained steady / declined slightly.',
      '投稿引出: Knowing that our school newspaper is inviting contributions on..., I\'d like to share my experience/thoughts.',
      '倡议书收尾: Let\'s join hands and take immediate action! Every small effort counts / makes a big difference.',
    ],
    solvingMethods: [
      {
        title: '图表作文“抓极值+析趋势+给对策”三步法',
        trigger: '题目附有柱状图、饼图或折线图，要求描述并评论',
        steps: [
          '首段（概述数据）：切忌逐项报流水账，只抓“最高/最低值”“最大增幅/降幅”和“总体对比趋势”',
          '中段（剖析成因）：用 2 个核心原因解释数据背后的现象（There are two main factors contributing to this trend）',
          '尾段（提出建议/展望）：给出具体、可执行的建议或对未来趋势的理性展望',
        ],
      },
      {
        title: '倡议书与投稿“共情+行动”升格法',
        trigger: '题目要求向全校师生发出倡议或给英文报刊/栏目投稿',
        steps: [
          '投稿：突出“个人真实感+启发意义”，首段点明栏目与主题，中段用具体小故事支撑观点，尾段呼吁思考',
          '倡议书：先用紧迫现状唤醒共情，中段用动宾短语/祈使句列出 2–3 条低门槛具体行动（Instead of..., we can...）',
          '尾段用“微小改变汇聚大力量”式金句升华（Many hands make light work / Start small, start now）',
        ],
      },
    ],
    pitfalls:
      '图表作文机械罗列每一个数字却漏掉原因分析或个人观点；倡议书通篇空喊“protect the environment”却没有一条具体可落地的做法；中英文标点与数字百分比表述不规范。',
  },
  {
    id: 'eng_xb4_writing_polish',
    name: '高考英语写作高级句式衔接与润色',
    grade: 2,
    book: '选择性必修第四册',
    chapter: 'Unit 4 Never too old to learn',
    logicTrack: '应用文与读后续写',
    logicOrder: 6,
    prereqIds: [
      'eng_xb3_inversion',
      'eng_xb3_cont_details',
      'eng_xb4_cleft_sentence',
      'eng_xb4_app_chart_proposal',
    ],
    concepts:
      '写作最后 1–2 档的差距来自“句式多样性（语法复杂度）、词汇地道性（精准搭配）与逻辑衔接（自然流畅）”。切忌每句都以 I/We/He 开头，有意识地在一篇作文中穿插 2–3 处非谓语、倒装、强调句、定语从句与无灵主语即可稳步提档。',
    formulas: [
      '五类高分句式菜单: 非谓语作状语 | 非限制性定语从句 (, which...) | Not only + 倒装, but also... | It is...that... 强调句 | with 复合结构',
      '衔接升级: First -> To begin with / Initially | Also -> Moreover / Furthermore / What\'s more | Because of -> Owing to / Due to | So -> Consequently / Therefore',
      '地道动词升级: help -> assist/benefit/enable | improve -> enhance/boost/promote | learn -> acquire/grasp/gain insight into | very important -> vital/crucial/essential',
    ],
    solvingMethods: [
      {
        title: '“三句合二”句式升格润色法',
        trigger: '草稿写完检查时发现全是短小简单句，主语重复出现',
        steps: [
          '合并同主语连续动作：把其中一个简单句降级为分词短语作状语（e.g. Seeing the mess, he immediately began to clean it up）',
          '合并解释评价句：把后面的 it/this 评价句转化为“, which + 谓语”非限制性定语从句',
          '抽取全文最重要的一条结论或感悟句，用 Not only 倒装或 It is...that... 强调句精准提亮',
        ],
      },
      {
        title: '考前“三查一留”防失分终检法',
        trigger: '应用文与读后续写写完后的最后 2 分钟复查',
        steps: [
          '一查语法硬伤：主谓一致、时态统一、名词单复数、拼写（尤其高频错词 truly, opportunity, environment, necessary）',
          '二查句法完整性：杜绝双谓语逗号拼接、缺谓语碎片句以及中文式直译表达',
          '三查卷面与字数：字数控制在合理区间（应用文 80–110 词，续写 150–180 词），卷面整洁无大面积涂改，留出积极向上的收尾',
        ],
      },
    ],
    pitfalls:
      '为了追求“高级感”强行堆砌长难句却导致语法错误频出（准确自然永远高于生僻堆砌）；忽略单词书写规范与连笔，影响阅卷印象分。',
  },
];

