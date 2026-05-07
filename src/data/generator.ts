import { HeroFormInput, GenerationResult, SkillInfo } from '../types'
import { normalizeFormInput } from '../utils/formDefaults'
import { normalizeUnitProfile } from '../utils/unitProfile'

const THEME_ELEMENTS: Record<string, string[]> = {
  '火焰': ['火焰', '熔岩', '火星', '白热核心', '燃烧轨迹', '灼热气浪'],
  '熔岩': ['熔岩裂缝', '岩浆喷涌', '赤红核心', '火山灰', '灼热岩甲'],
  '乌鸦': ['黑羽', '乌鸦剪影', '羽毛粒子', '暗色残影', '鸦群风暴'],
  '冰霜': ['寒冰', '霜雾', '冰晶碎片', '冰蓝色光芒', '冻结轨迹'],
  '雷电': ['闪电链', '雷光', '电弧', '静电场', '轰雷'],
  '影子': ['暗影雾', '虚无裂隙', '暗紫色光辉', '影子分裂', '黑暗吞噬'],
  '灵魂': ['幽蓝魂火', '灵体残影', '魂线', '灯笼光', '半透明粒子'],
  '毒雾': ['毒雾云团', '腐蚀气泡', '绿色孢子', '酸液飞溅', '中毒标记'],
  '藤蔓': ['藤蔓缠绕', '根须刺击', '叶片粒子', '荆棘圈', '自然纹路'],
  '机械': ['齿轮', '电火花', '金属碎片', '能量核心', '机械臂'],
  '星辰': ['星光', '银河轨迹', '星尘粒子', '宇宙裂隙', '星座连线'],
}

const WORLDVIEW_ELEMENTS: Record<string, string[]> = {
  '暗黑奇幻': ['焦黑岩石', '暗金边框', '熔岩裂缝', '哥特式建筑', '恶魔符文'],
  '东方妖怪': ['水墨云雾', '符咒', '妖气', '古庙', '阴阳阵', '式神'],
  '废土': ['锈蚀金属', '辐射废墟', '变异植物', '防毒面具', '废墟城市'],
  '科幻': ['全息界面', '能量护盾', '等离子武器', '赛博装甲', '霓虹灯'],
  '蒸汽朋克': ['齿轮', '蒸汽管道', '铜管', '飞行艇', '发条装置'],
}

const ROLE_TRAITS: Record<string, string[]> = {
  '刺客': ['轻甲', '披风', '双短刃', '突进姿态'],
  '法师': ['法杖', '魔法阵', '能量光环', '施法手势'],
  '坦克': ['重甲', '巨盾', '守护姿态', '坚固轮廓'],
  '辅助': ['治愈之光', '祝福光环', '守护结界', '温和姿态'],
  '射手': ['长弓', '瞄准姿态', '弹道轨迹', '轻便护甲'],
  '战士': ['重剑', '战吼', '冲锋姿态', '钢铁铠甲'],
  '近战怪': ['前倾爪击', '低伏身形', '短距离扑咬', '硬直明显'],
  '远程怪': ['炮口/弓臂', '后撤动作', '瞄准红线', '薄弱核心'],
  '控制怪': ['束缚器官', '警示光圈', '控制前摇', '脆弱背部'],
  '机制型 Boss': ['巨大轮廓', '阶段核心', '弱点装甲', '压迫姿态'],
  '输出型 Boss': ['高举武器', '蓄力光圈', '狂暴纹路', '大范围挥击'],
}

function pick<T>(arr: T[], fallback: T): T {
  return arr.length ? arr[Math.floor(Math.random() * arr.length)] : fallback
}

function take<T>(arr: T[], count: number): T[] {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, count)
}

function splitThemes(theme: string) {
  return theme.split(/[、,，]/).map(t => t.trim()).filter(Boolean)
}

function expectedSkillCount(input: HeroFormInput) {
  if (input.skillStyle === '普通怪 2 技能') return 2
  if (input.skillStyle === '3 技能简化') return 3
  if (input.skillStyle === '被动 + 主动') return 3
  if (input.entityType === '普通怪物') return 2
  if (input.entityType === '精英怪物') return 4
  if (input.entityType === '召唤物') return 3
  return 5
}

function unitTitle(input: HeroFormInput) {
  if (input.entityType === 'Boss') return '像素风 Boss 多阶段技能特效设计稿'
  if (input.entityType.includes('怪物')) return '像素风怪物行为与攻击特效设计稿'
  if (input.entityType.includes('NPC') || input.entityType === '中立单位') return '像素风 NPC 角色与技能表现设计稿'
  if (input.entityType === '召唤物') return '像素风召唤物表现设计稿'
  return '像素风英雄技能特效设计稿'
}

function generateName(input: HeroFormInput) {
  const main = splitThemes(input.theme)[0] || '像素'
  const suffix = input.entityType === 'Boss' ? '巨像' :
    input.entityType.includes('怪物') ? '巡猎者' :
    input.entityType.includes('NPC') ? '引路人' :
    input.entityType === '召唤物' ? '灵侍' :
    input.role === '刺客' ? '影刃' : input.role === '法师' ? '术王' : '守望'
  return `${main}${suffix}`
}

function generateTitle(input: HeroFormInput) {
  if (input.entityType === 'Boss') return `${input.sizeLevel} ${input.role}`
  if (input.entityType.includes('怪物')) return `${input.sizeLevel} ${input.role}`
  if (input.entityType.includes('NPC')) return input.entityType === '友方 NPC' ? '剧情支援者' : '敌对精英角色'
  if (input.entityType === '召唤物') return '协同召唤单位'
  return `${splitThemes(input.theme)[0] || '元素'}${input.role}`
}

function makeSkill(partial: Partial<SkillInfo>): SkillInfo {
  return {
    name: partial.name || '未命名技能',
    type: partial.type || '普通技能',
    description: partial.description || '执行一次清晰的战斗动作',
    mechanic: partial.mechanic || '命中后造成效果，存在可识别前摇',
    cooldown: partial.cooldown || '8s',
    cost: partial.cost || '冷却制',
    values: partial.values || '原型数值: 中等强度，可按关卡节奏调整',
    visualDescription: partial.visualDescription || '像素风粒子、清晰描边、命中反馈明确',
  }
}

function generateSkills(input: HeroFormInput): SkillInfo[] {
  const themes = splitThemes(input.theme)
  const main = themes[0] || '元素'
  const visuals = themes.flatMap(t => THEME_ELEMENTS[t] || []).concat(THEME_ELEMENTS[main] || [])
  const traits = ROLE_TRAITS[input.role] || []
  const visual = (i: number) => pick(visuals, main)
  const trait = (i: number) => pick(traits, '单位')

  if (input.entityType === 'Boss') {
    return [
      makeSkill({ name: `${main}践踏`, type: '阶段技能', description: '阶段 1 使用扇形震地攻击压缩玩家走位', mechanic: '阶段 1: 大范围前摇，玩家可绕后攻击弱点核心', cooldown: '10s', cost: input.resourceType, values: '震地 160% / 弱点暴露 4s', visualDescription: `${trait(0)}砸地，${visual(0)}冲击波沿地面扩散，安全区用暗色像素边框标识` }),
      makeSkill({ name: `${main}裂隙`, type: '机制技能', description: '召唤地面裂隙，迫使玩家移动并观察安全窗口', mechanic: '阶段转换前铺场，裂隙有固定顺序和反制路线', cooldown: '14s', cost: input.resourceType, values: '裂隙 90%/秒 / 持续 5s', visualDescription: `${visual(1)}裂缝逐格亮起，像素警示格先出现再喷发` }),
      makeSkill({ name: `${main}护核`, type: '阶段技能', description: '阶段 2 获得护甲，只有攻击发光弱点才能打断蓄力', mechanic: '阶段 2: 弱点窗口、护甲减伤、打断奖励', cooldown: '18s', cost: input.resourceType, values: '护甲减伤 45% / 打断后易伤 6s', visualDescription: `巨大外壳闭合，${visual(2)}核心闪烁，弱点像素块高亮` }),
      makeSkill({ name: `${main}狂怒`, type: '狂暴技能', description: '低血量进入狂暴，攻击频率提高并混合前两阶段招式', mechanic: '30% 生命触发狂暴，节奏加快但弱点暴露更频繁', cooldown: '一次触发', cost: '生命阈值', values: '攻速 +35% / 弱点窗口 +2s', visualDescription: `全身出现赤色像素裂纹，${visual(3)}粒子从装甲缝隙喷出` }),
      makeSkill({ name: `${main}终焉坠击`, type: '终结技能', description: '蓄力终结技覆盖大范围，要求玩家进入安全区或打断弱点', mechanic: '终结技: 大范围压制、安全区、弱点打断', cooldown: '60s', cost: '狂暴值', values: '伤害 420% / 安全区 2-3 个', visualDescription: `全屏暗化，${visual(4)}陨落形成巨大像素爆炸，安全区边缘金色闪烁` }),
    ]
  }

  if (input.entityType === '普通怪物') {
    return [
      makeSkill({ name: `${main}巡逻射击`, type: '普通技能', description: '巡逻时发现玩家后停顿瞄准，发射一枚可躲避弹体', mechanic: '巡逻 -> 发现 -> 瞄准 -> 射击，攻击后拉开距离', cooldown: '4s', cost: input.resourceType, values: '伤害 55% / 瞄准前摇 0.8s', visualDescription: `${trait(0)}亮起警戒灯，${visual(0)}弹体沿直线飞出，命中有小型像素火花` }),
      makeSkill({ name: `${main}后撤警戒`, type: '行为技能', description: '血量较低或玩家靠近时后撤，并短暂呼叫附近单位', mechanic: '低血量逃跑、保持射程、呼叫同伴；弱点是后撤时无法攻击', cooldown: '12s', cost: 'AI 行为', values: '后撤 3 格 / 呼叫范围中等', visualDescription: `脚下出现退避箭头，${visual(1)}信号波向外扩散，背部弱点短暂高亮` }),
    ]
  }

  if (input.entityType === '精英怪物') {
    return [
      makeSkill({ name: `${main}强袭`, type: '普通技能', description: '带有明显前摇的强化攻击', mechanic: '前摇可打断，命中后叠加威胁层数', cooldown: '7s', cost: input.resourceType, values: '伤害 130% / 威胁 +1', visualDescription: `${visual(0)}能量聚到武器端，攻击轨迹清晰` }),
      makeSkill({ name: `${main}护体`, type: '强化机制', description: '短暂获得护盾并强化下一次攻击', mechanic: '强化机制；护盾期间背后弱点更亮，可被绕后反制', cooldown: '16s', cost: input.resourceType, values: '护盾 180% / 易伤 4s', visualDescription: `${visual(1)}护盾像素块环绕，背部核心闪烁` }),
      makeSkill({ name: `${main}压制圈`, type: '机制技能', description: '释放范围控制，限制玩家站位', mechanic: '区域压制，有边缘安全窗口', cooldown: '18s', cost: input.resourceType, values: '减速 35% / 持续 4s', visualDescription: `${visual(2)}圆环逐格展开，边缘出现安全缺口` }),
      makeSkill({ name: `${main}破绽暴露`, type: '弱点机制', description: '连续攻击后进入疲劳，暴露反制窗口', mechanic: '反制点: 三次攻击后硬直 2s', cooldown: '循环触发', cost: '无', values: '硬直 2s / 受伤 +25%', visualDescription: `动作停顿，像素汗点与裂纹显示疲劳状态` }),
    ]
  }

  if (input.entityType.includes('NPC') || input.entityType === '中立单位') {
    const friendly = input.entityType === '友方 NPC' || input.entityType === '中立单位'
    return [
      makeSkill({ name: friendly ? `${main}指引` : `${main}号令`, type: '行为能力', description: friendly ? '为玩家提供路径提示、剧情线索或短时增益' : '指挥小兵集火目标并展示阵营压迫感', mechanic: friendly ? '剧情引导 + 轻量支援，不抢玩家操作' : 'AI 指挥，存在打断窗口', cooldown: '剧情触发', cost: input.resourceType, values: friendly ? '增益 10s / 触发一次' : '集火 6s / 可打断', visualDescription: `${visual(0)}光点形成方向线，角色动作温和清晰` }),
      makeSkill({ name: friendly ? `${main}庇护` : `${main}压制`, type: friendly ? '支援技能' : '战斗技能', description: friendly ? '治疗或护盾附近友方单位' : '释放中距离压制攻击', mechanic: friendly ? '治疗、护盾、保护关键目标' : '攻击前摇明显，适合玩家反制', cooldown: '12s', cost: input.resourceType, values: friendly ? '治疗 120% / 护盾 80%' : '伤害 140% / 硬直 0.5s', visualDescription: `${visual(1)}粒子沿法阵扩散，像素 UI 标记目标` }),
      makeSkill({ name: `${main}剧情动作`, type: '剧情表现', description: '用于对话、转场、战斗前后表现身份', mechanic: '非战斗表现，服务关卡节奏和叙事', cooldown: '剧情触发', cost: '无', values: '无直接伤害', visualDescription: `像素表情变化、短帧动作和${input.faction || '阵营'}徽记闪烁` }),
    ]
  }

  if (input.entityType === '召唤物') {
    return [
      makeSkill({ name: `${main}协同攻击`, type: '主动技能', description: '跟随主人攻击同一目标', mechanic: '自动锁定主人目标，持续时间结束后消散', cooldown: '5s', cost: '召唤持续时间', values: '伤害 60% / 持续 18s', visualDescription: `${visual(0)}小型像素体飞向目标，命中后回到主人附近` }),
      makeSkill({ name: `${main}护主`, type: '被动技能', description: '主人受到攻击时短暂阻挡一次伤害', mechanic: '召唤限制: 每次召唤最多触发一次护主', cooldown: '一次触发', cost: '召唤物生命', values: '减伤 35% / 触发后消耗生命', visualDescription: `${visual(1)}护盾在主人前方展开，召唤物轮廓变淡` }),
      makeSkill({ name: `${main}消散`, type: '结束表现', description: '持续时间结束或生命耗尽时爆成粒子', mechanic: '消散时造成小范围反馈，不喧宾夺主', cooldown: '结束触发', cost: '无', values: '小范围 40%', visualDescription: `${visual(2)}粒子向上漂散，留下短暂召唤符号` }),
    ]
  }

  const base: SkillInfo[] = [
    makeSkill({ name: `${main}共鸣`, type: '被动技能', description: `命中时叠加${main}印记，满层触发额外效果`, mechanic: `印记叠加、资源系统: ${input.resourceType}`, cooldown: '无', cost: '无', values: '每层 +5% / 满层 120%', visualDescription: `${visual(0)}粒子环绕角色，满层出现像素爆裂` }),
    makeSkill({ name: `${main}突袭`, type: '技能 1', description: `释放${main}力量进行突进或打击`, mechanic: '位移/伤害，适合玩家主动操作', cooldown: '6s', cost: input.resourceType, values: '伤害 150%', visualDescription: `${trait(1)}带出${visual(1)}轨迹，动作起收帧清晰` }),
    makeSkill({ name: `${main}屏障`, type: '技能 2', description: `形成${main}护盾或防御区域`, mechanic: '防御、反制、保护窗口', cooldown: '10s', cost: input.resourceType, values: '护盾 200%', visualDescription: `${visual(2)}像素护盾环绕，边缘有高亮描边` }),
    makeSkill({ name: `${main}领域`, type: '技能 3', description: `创造持续影响战场的${main}区域`, mechanic: '区域持续伤害或控制', cooldown: '14s', cost: input.resourceType, values: '每秒 80% / 持续 4s', visualDescription: `${visual(3)}法阵铺开，地面像素格逐步亮起` }),
    makeSkill({ name: `${main}审判`, type: '终极技能', description: `汇聚${main}力量释放终极打击`, mechanic: '范围爆发 + 视觉高潮 + 反制提示', cooldown: '75s', cost: input.resourceType, values: '伤害 400%', visualDescription: `全屏${visual(4)}风暴，角色高举武器形成终极像素爆炸` }),
  ]
  return base.slice(0, expectedSkillCount(input))
}

function generateImagePrompt(input: HeroFormInput, heroName: string, heroTitle: string, skills: SkillInfo[]): string {
  const themes = splitThemes(input.theme)
  const main = themes[0] || '元素'
  const world = WORLDVIEW_ELEMENTS[input.worldview] || []
  const promptTitle = unitTitle(input)
  const modules = Array.from({ length: 5 }, (_, idx) => {
    const skill = skills[idx]
    const fallback = input.entityType === 'Boss' ? `阶段 ${idx + 1} 机制、弱点窗口或狂暴节奏` :
      input.entityType.includes('怪物') ? `行为动作、巡逻追击、命中反馈或死亡特效` :
      input.entityType.includes('NPC') ? `对话、支援、治疗、引导或剧情表现` :
      input.entityType === '召唤物' ? `召唤出现、跟随、协同攻击或消散表现` :
      `技能释放、角色动作和战斗特效`
    return `【技能模块 ${idx + 1}】
${skill ? `模块对象: ${skill.name} (${skill.type})。描述 ${skill.description}。机制 ${skill.mechanic}。视觉 ${skill.visualDescription}。` : `模块对象: ${fallback}。`}
特效要求: 像素风粒子、清晰前摇、命中反馈、可读性强，使用${main}主题色并适配${input.combatView}。`
  }).join('\n\n')

  return `【核心目标】
生成一张面向游戏策划和美术团队的"${promptTitle}"，对象为${input.entityType}"${heroName} · ${heroTitle}"。设计目标是${input.designGoal}，游戏类型为${input.gameType}，需要清晰展示${input.controlType}单位在${input.combatView}中的定位、行为节奏、技能组织方式和像素风视觉方向。

【画面比例与构图】
画面比例: 3:4 竖版构图(1024x1365)。顶部为${input.entityType}主视觉，中段为状态、阵营、资源与技能/行为图标导航，下方为 5 个模块化展示区。若实际技能少于 5 个，多余模块用于行为逻辑、弱点窗口、阶段变化、死亡或剧情表现。

【顶部主视觉】
${heroName} 的全身像素风立绘，定位为${input.role}，体型/威胁等级为${input.sizeLevel}，阵营为${input.faction || '未指定阵营'}。外观需要体现${input.theme}主题、${input.worldview}世界观和${input.entityType}身份，背景可使用${pick(world, input.worldview)}、像素阴影、低色阶高对比描边。

【标题区域】
主标题: "${heroName} · ${heroTitle}"。副标题: "${input.gameType} · ${input.entityType} · ${input.role} · ${input.designGoal}"。标题使用像素风字体、暗金或橙色描边，浅色主题下也要保持深色文字和清晰边框。

【图标导航区】
图标区展示${input.skillStyle}。技能/行为图标按模块横向排列，每个图标 32x32 像素，显示类型、冷却或触发条件。玩家英雄强调技能快捷键；怪物和 Boss 强调行为、阶段、弱点和反制窗口；NPC 强调支援、剧情或阵营身份。

【下方特效展示区总要求】
每个模块包含图标、名称、机制说明、数值草案和像素风特效缩略图。整体必须体现 gameType=${input.gameType}、entityType=${input.entityType}、controlType=${input.controlType}、combatView=${input.combatView}、designGoal=${input.designGoal}、skillStyle=${input.skillStyle}。复杂度为${input.complexity}，生成强度为${input.intensity}。

${modules}

【视觉风格】
pixel art, 像素边缘清晰, 像素游戏技能特效设计板, 像素风 UI, 像素网格, retro game style, 16-bit aesthetic。主色围绕${main}主题，辅以${input.worldview}环境元素。所有模块使用统一像素边框、有限色板、清晰轮廓和可读的动作剪影。

【细节要求】
- 明确${input.entityType}的身份，不要把怪物、Boss 或 NPC 写成普通玩家英雄。
- Boss 需要阶段变化、弱点窗口和狂暴节奏；怪物需要巡逻、追击、攻击前摇、死亡反馈；NPC 需要剧情、支援或阵营表现；召唤物需要跟随、协同、持续时间和消散。
- 技能或行为的前摇、命中、硬直、反制点要可视化。
- 使用${input.resourceType}作为资源/限制表达。

【画面质量】
分辨率 1024x1365，像素块清晰可见，色彩控制在 32 色以内，高对比但不过曝。每个模块在缩略图下仍能辨识动作、危险区、弱点区和粒子方向，适合策划评审和美术拆解。

【避免内容】
- 避免写实 3D、照片质感、模糊渐变和现代扁平 UI。
- 避免与${input.gameType}、${input.entityType}、${input.combatView}不匹配的表现。
- 避免技能数量和${input.skillStyle}冲突。
- 避免 Boss 没有阶段，普通怪物技能过多，NPC 只剩爆发输出。`
}

export function generateHero(rawInput: HeroFormInput): GenerationResult {
  const input = normalizeFormInput(rawInput)
  const heroName = generateName(input)
  const heroTitle = generateTitle(input)
  const themes = splitThemes(input.theme)
  const main = themes[0] || '元素'
  const visualDesc = themes.map(t => `${t}(${take(THEME_ELEMENTS[t] || [t], 2).join('、')})`).join('，')
  const skills = generateSkills(input)

  const hero = {
    name: heroName,
    title: heroTitle,
    role: input.role,
    worldview: input.worldview,
    coreMechanic: input.entityType === 'Boss'
      ? `多阶段战斗节奏: 阶段 1 试探压迫，阶段 2 弱点护核，低血量狂暴；弱点窗口与安全区是主要反制点。`
      : input.entityType.includes('怪物')
        ? `AI 行为循环: 巡逻、发现玩家、追击或拉开距离；通过明显前摇、低血量行为和弱点窗口提供反制空间。`
        : input.entityType.includes('NPC')
          ? `围绕${input.designGoal}提供支援、剧情引导和阵营表现，行为不抢占玩家核心操作。`
          : input.entityType === '召唤物'
            ? `跟随主人、自动协同攻击，受持续时间和召唤限制约束，消散时提供清晰反馈。`
            : `${main}印记叠加与引爆，结合${input.combatStyles.join('+')}战斗风格，适配${input.gameType}。`,
    appearance: `${input.sizeLevel}${input.entityType}，${ROLE_TRAITS[input.role]?.slice(0, 3).join('、') || input.role}，${visualDesc}环绕，${input.faction ? `归属${input.faction}，` : ''}像素风${input.worldview}风格。`,
  }

  const imagePrompt = generateImagePrompt(input, heroName, heroTitle, skills)
  const unitProfile = normalizeUnitProfile(undefined, input, hero, skills)
  return { hero, skills, imagePrompt, unitProfile }
}
