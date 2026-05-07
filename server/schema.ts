export interface HeroFormInput {
  gameType: string
  entityType: string
  controlType: string
  combatView: string
  designGoal: string
  complexity: string
  faction: string
  sizeLevel: string
  resourceType: string
  skillStyle: string
  theme: string
  role: string
  combatStyles: string[]
  worldview: string
  artStyle: string
  skillCount: number
  intensity: string
  outputType: string
}

export interface HeroInfo {
  name: string
  title: string
  role: string
  worldview: string
  coreMechanic: string
  appearance: string
}

export interface SkillInfo {
  name: string
  type: string
  description: string
  mechanic: string
  cooldown: string
  cost: string
  values: string
  visualDescription: string
}

export interface BossPhase {
  name: string
  trigger: string
  behavior: string
  weakPoint: string
}

export interface BehaviorStep {
  name: string
  trigger: string
  action: string
  counterplay: string
}

export interface UnitProfile {
  entityType: string
  designSummary: string
  combatRole: string
  behaviorLoop: BehaviorStep[]
  phases: BossPhase[]
  weakPoints: string[]
  counterplay: string[]
  aiRules: string[]
  dialogueHooks: string[]
  summonRules: string[]
  lootOrRewards: string[]
}

export interface GenerationResult {
  hero: HeroInfo
  skills: SkillInfo[]
  imagePrompt: string
  unitProfile?: UnitProfile
}

const VALID_ROLES = ['刺客', '法师', '坦克', '辅助', '射手', '战士', '近战怪', '远程怪', '控制怪', '召唤怪', '爆发怪', '防御怪', '机制型 Boss', '输出型 Boss', '召唤型 Boss', '生存压迫型 Boss']
const VALID_STYLES = ['爆发', '控制', '召唤', '治疗', '持续输出', '位移', '防御', '群体压制', '追击', '逃跑', '阶段变化', '远程投射']
const VALID_WORLDS = ['暗黑奇幻', '东方妖怪', '废土', '科幻', '蒸汽朋克']
const VALID_INTENSITIES = ['保守', '标准', '夸张']
const VALID_OUTPUTS = ['技能特效设计稿', '英雄设定海报', '技能图标设计稿']
const VALID_GAME_TYPES = ['MOBA', 'ARPG', 'Roguelike', '回合制 RPG', '横版动作', '塔防', '战棋', '卡牌 RPG', '生存冒险']
const VALID_ENTITY_TYPES = ['玩家英雄', '友方 NPC', '敌方 NPC', '普通怪物', '精英怪物', 'Boss', '召唤物', '中立单位']
const VALID_CONTROL_TYPES = ['玩家操控', 'AI 控制', '半自动', '剧情控制', '环境触发']
const VALID_COMBAT_VIEWS = ['俯视角', '横版', '侧视角', '回合制格子', '卡牌界面', '塔防路径', '2D 平面战斗', '近似 MOBA 视角']
const VALID_DESIGN_GOALS = ['原型展示', '可落地数值草案', 'Boss 机制设计', '普通关卡怪物', '教学关卡单位', '高难挑战单位', '剧情角色设定', '技能特效展示']
const VALID_COMPLEXITIES = ['简单', '标准', '复杂', '高难']
const VALID_SIZE_LEVELS = ['小型', '中型', '大型', '巨型', '首领级']
const VALID_RESOURCE_TYPES = ['无资源', '法力', '能量', '怒气', '冷却制', '弹药', '充能', '护盾值', '生命消耗']
const VALID_SKILL_STYLES = ['标准 5 技能', '3 技能简化', 'Boss 多阶段', '普通怪 2 技能', '被动 + 主动', '光环 + 召唤', '远程投射', '近战连招']

function defaultControlType(entityType: string) {
  if (entityType === '玩家英雄') return '玩家操控'
  if (entityType === '召唤物') return '半自动'
  return 'AI 控制'
}

function defaultSizeLevel(entityType: string) {
  if (entityType === '普通怪物') return '小型'
  if (entityType === 'Boss') return '首领级'
  return '中型'
}

export function validateInput(body: unknown): { ok: true; data: HeroFormInput } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: '请求体必须是一个 JSON 对象' }
  }

  const b = body as Record<string, unknown>
  const entityType = typeof b.entityType === 'string' && VALID_ENTITY_TYPES.includes(b.entityType) ? b.entityType : '玩家英雄'

  if (typeof b.theme !== 'string' || !b.theme.trim()) {
    return { ok: false, error: 'theme 必须为非空字符串' }
  }
  if (typeof b.role !== 'string' || !VALID_ROLES.includes(b.role)) {
    return { ok: false, error: `role 必须为以下之一: ${VALID_ROLES.join(', ')}` }
  }
  if (!Array.isArray(b.combatStyles) || b.combatStyles.length === 0) {
    return { ok: false, error: 'combatStyles 必须为非空数组' }
  }
  for (const s of b.combatStyles) {
    if (typeof s !== 'string' || !VALID_STYLES.includes(s)) {
      return { ok: false, error: `combatStyles 包含无效值: ${s}` }
    }
  }
  if (typeof b.worldview !== 'string' || !VALID_WORLDS.includes(b.worldview)) {
    return { ok: false, error: `worldview 必须为以下之一: ${VALID_WORLDS.join(', ')}` }
  }
  if (typeof b.intensity !== 'string' || !VALID_INTENSITIES.includes(b.intensity)) {
    return { ok: false, error: `intensity 必须为以下之一: ${VALID_INTENSITIES.join(', ')}` }
  }
  if (typeof b.outputType !== 'string' || !VALID_OUTPUTS.includes(b.outputType)) {
    return { ok: false, error: `outputType 必须为以下之一: ${VALID_OUTPUTS.join(', ')}` }
  }

  return {
    ok: true,
    data: {
      theme: b.theme as string,
      role: b.role as string,
      combatStyles: b.combatStyles as string[],
      worldview: b.worldview as string,
      gameType: typeof b.gameType === 'string' && VALID_GAME_TYPES.includes(b.gameType) ? b.gameType : 'ARPG',
      entityType,
      controlType: typeof b.controlType === 'string' && VALID_CONTROL_TYPES.includes(b.controlType) ? b.controlType : defaultControlType(entityType),
      combatView: typeof b.combatView === 'string' && VALID_COMBAT_VIEWS.includes(b.combatView) ? b.combatView : '俯视角',
      designGoal: typeof b.designGoal === 'string' && VALID_DESIGN_GOALS.includes(b.designGoal) ? b.designGoal : '原型展示',
      complexity: typeof b.complexity === 'string' && VALID_COMPLEXITIES.includes(b.complexity) ? b.complexity : '标准',
      faction: typeof b.faction === 'string' ? b.faction : '',
      sizeLevel: typeof b.sizeLevel === 'string' && VALID_SIZE_LEVELS.includes(b.sizeLevel) ? b.sizeLevel : defaultSizeLevel(entityType),
      resourceType: typeof b.resourceType === 'string' && VALID_RESOURCE_TYPES.includes(b.resourceType) ? b.resourceType : '冷却制',
      skillStyle: typeof b.skillStyle === 'string' && VALID_SKILL_STYLES.includes(b.skillStyle) ? b.skillStyle : '标准 5 技能',
      artStyle: typeof b.artStyle === 'string' ? b.artStyle : '像素风',
      skillCount: typeof b.skillCount === 'number' ? b.skillCount : 5,
      intensity: b.intensity as string,
      outputType: b.outputType as string,
    },
  }
}

function getField(obj: Record<string, unknown>, ...candidates: string[]): string | undefined {
  for (const key of candidates) {
    const val = obj[key]
    if (typeof val === 'string' && val.trim()) return val
  }
  return undefined
}

function getStringList(obj: Record<string, unknown>, key: string): string[] {
  const value = obj[key]
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0) : []
}

function normalizeBehaviorSteps(value: unknown): BehaviorStep[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map(item => ({
      name: getField(item, 'name') || '行为步骤',
      trigger: getField(item, 'trigger') || '条件触发',
      action: getField(item, 'action') || '执行单位行为',
      counterplay: getField(item, 'counterplay') || '观察前摇并反制',
    }))
}

function normalizeBossPhases(value: unknown): BossPhase[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map(item => ({
      name: getField(item, 'name') || '阶段',
      trigger: getField(item, 'trigger') || '生命或机制触发',
      behavior: getField(item, 'behavior') || '改变攻击节奏',
      weakPoint: getField(item, 'weakPoint') || '阶段中暴露弱点窗口',
    }))
}

function normalizeUnitProfile(obj: Record<string, unknown>): UnitProfile | undefined {
  if (!obj.unitProfile || typeof obj.unitProfile !== 'object') return undefined
  const raw = obj.unitProfile as Record<string, unknown>
  return {
    entityType: getField(raw, 'entityType') || '玩家英雄',
    designSummary: getField(raw, 'designSummary') || '结构化单位摘要',
    combatRole: getField(raw, 'combatRole') || '战斗定位',
    behaviorLoop: normalizeBehaviorSteps(raw.behaviorLoop).slice(0, 8),
    phases: normalizeBossPhases(raw.phases).slice(0, 6),
    weakPoints: getStringList(raw, 'weakPoints'),
    counterplay: getStringList(raw, 'counterplay'),
    aiRules: getStringList(raw, 'aiRules'),
    dialogueHooks: getStringList(raw, 'dialogueHooks'),
    summonRules: getStringList(raw, 'summonRules'),
    lootOrRewards: getStringList(raw, 'lootOrRewards'),
  }
}

export function validateLLMResult(obj: unknown): { ok: true; data: GenerationResult } | { ok: false; error: string } {
  if (!obj || typeof obj !== 'object') {
    return { ok: false, error: 'LLM 返回的不是有效对象' }
  }

  const o = obj as Record<string, unknown>

  // Validate hero
  if (!o.hero || typeof o.hero !== 'object') {
    return { ok: false, error: '缺少 hero 字段' }
  }
  const hero = o.hero as Record<string, unknown>
  const heroName = getField(hero, 'name')
  const heroTitle = getField(hero, 'title')
  const heroRole = getField(hero, 'role')
  const heroWorldview = getField(hero, 'worldview')
  const heroMechanic = getField(hero, 'coreMechanic', 'coreMechanism')
  const heroAppearance = getField(hero, 'appearance')

  if (!heroName) return { ok: false, error: 'hero.name 缺失或为空' }
  if (!heroTitle) return { ok: false, error: 'hero.title 缺失或为空' }
  if (!heroRole) return { ok: false, error: 'hero.role 缺失或为空' }
  if (!heroWorldview) return { ok: false, error: 'hero.worldview 缺失或为空' }
  if (!heroMechanic) return { ok: false, error: 'hero.coreMechanic 缺失或为空' }
  if (!heroAppearance) return { ok: false, error: 'hero.appearance 缺失或为空' }

  // Validate skills
  if (!Array.isArray(o.skills)) {
    return { ok: false, error: '缺少 skills 数组' }
  }
  if (o.skills.length < 2 || o.skills.length > 5) {
    return { ok: false, error: `skills 数量应为 2-5，实际为 ${o.skills.length}` }
  }

  const normalizedSkills: SkillInfo[] = []
  for (let i = 0; i < o.skills.length; i++) {
    const sk = o.skills[i] as Record<string, unknown>
    const name = getField(sk, 'name')
    const type = getField(sk, 'type')
    const description = getField(sk, 'description')
    const mechanic = getField(sk, 'mechanic', 'mechanism')
    const cooldown = getField(sk, 'cooldown')
    const cost = getField(sk, 'cost')
    const values = getField(sk, 'values')
    const visualDescription = getField(sk, 'visualDescription', 'visual', 'pixelVisual')

    if (!name) return { ok: false, error: `skills[${i}].name 缺失或为空` }
    if (!type) return { ok: false, error: `skills[${i}].type 缺失或为空` }
    if (!description) return { ok: false, error: `skills[${i}].description 缺失或为空` }
    if (!mechanic) return { ok: false, error: `skills[${i}].mechanic 缺失或为空` }
    if (!cooldown) return { ok: false, error: `skills[${i}].cooldown 缺失或为空` }
    if (!cost) return { ok: false, error: `skills[${i}].cost 缺失或为空` }
    if (!values) return { ok: false, error: `skills[${i}].values 缺失或为空` }
    if (!visualDescription) return { ok: false, error: `skills[${i}].visualDescription 缺失或为空` }

    normalizedSkills.push({ name, type, description, mechanic, cooldown, cost, values, visualDescription })
  }

  // Validate imagePrompt
  if (typeof o.imagePrompt !== 'string' || !(o.imagePrompt as string).trim()) {
    return { ok: false, error: 'imagePrompt 缺失或为空' }
  }

  const unitProfile = normalizeUnitProfile(o)

  return {
    ok: true,
    data: {
      hero: {
        name: heroName,
        title: heroTitle,
        role: heroRole,
        worldview: heroWorldview,
        coreMechanic: heroMechanic,
        appearance: heroAppearance,
      },
      skills: normalizedSkills,
      imagePrompt: o.imagePrompt as string,
      ...(unitProfile ? { unitProfile } : {}),
    },
  }
}
