import { BehaviorStep, BossPhase, HeroFormInput, HeroInfo, SkillInfo, UnitProfile } from '../types'
import { normalizeFormInput } from './formDefaults'

function asStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0) : []
}

function asBehaviorSteps(value: unknown): BehaviorStep[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map(item => ({
      name: typeof item.name === 'string' ? item.name : '行为步骤',
      trigger: typeof item.trigger === 'string' ? item.trigger : '条件触发',
      action: typeof item.action === 'string' ? item.action : '执行单位行为',
      counterplay: typeof item.counterplay === 'string' ? item.counterplay : '观察前摇并规避',
    }))
}

function asBossPhases(value: unknown): BossPhase[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map(item => ({
      name: typeof item.name === 'string' ? item.name : '阶段',
      trigger: typeof item.trigger === 'string' ? item.trigger : '生命或机制触发',
      behavior: typeof item.behavior === 'string' ? item.behavior : '改变攻击节奏',
      weakPoint: typeof item.weakPoint === 'string' ? item.weakPoint : '阶段中暴露弱点窗口',
    }))
}

function skillBehavior(skills: SkillInfo[]): BehaviorStep[] {
  return skills.slice(0, 4).map(skill => ({
    name: skill.name,
    trigger: skill.cooldown,
    action: skill.mechanic,
    counterplay: skill.type.includes('弱点') ? skill.description : '观察前摇、控制距离或攻击弱点窗口',
  }))
}

function inferBossPhases(skills: SkillInfo[]): BossPhase[] {
  const phaseSkills = skills.filter(skill => /阶段|狂暴|终结|机制/.test(`${skill.type}${skill.name}${skill.mechanic}`))
  const source = phaseSkills.length > 0 ? phaseSkills : skills
  return source.slice(0, 4).map((skill, index) => ({
    name: skill.type.includes('狂暴') ? '狂暴阶段' : skill.type.includes('终结') ? '终结阶段' : `阶段 ${index + 1}`,
    trigger: skill.cooldown || (index === 0 ? '开场' : `生命降至 ${75 - index * 20}%`),
    behavior: `${skill.name}: ${skill.mechanic}`,
    weakPoint: /弱点|安全|打断|反制/.test(skill.mechanic) ? skill.mechanic : '技能后摇或蓄力期间暴露安全窗口',
  }))
}

export function normalizeUnitProfile(
  rawProfile: unknown,
  formInput: Partial<HeroFormInput> | null | undefined,
  hero: HeroInfo,
  skills: SkillInfo[],
): UnitProfile {
  const input = normalizeFormInput(formInput)
  const raw = rawProfile && typeof rawProfile === 'object' ? rawProfile as Record<string, unknown> : {}
  const entityType = typeof raw.entityType === 'string' ? raw.entityType : input.entityType
  const baseBehavior = skillBehavior(skills)
  const phases = asBossPhases(raw.phases)
  const behaviorLoop = asBehaviorSteps(raw.behaviorLoop)

  const fallbackWeakPoints = entityType === 'Boss'
    ? ['阶段转换期间核心暴露', '终结技蓄力时可打断', '大范围技能后存在安全窗口']
    : entityType.includes('怪物')
      ? ['攻击前摇明显', '后撤或换弹时无法攻击', '背部或核心短暂暴露']
      : entityType.includes('NPC')
        ? ['剧情节点可交互', '支援技能有冷却窗口']
        : entityType === '召唤物'
          ? ['持续时间有限', '主人被控制时协同中断']
          : ['关键技能冷却后存在反制窗口']

  return {
    entityType,
    designSummary: typeof raw.designSummary === 'string'
      ? raw.designSummary
      : `${hero.name} 是面向${input.gameType}的${entityType}，用于${input.designGoal}，核心围绕${hero.coreMechanic}`,
    combatRole: typeof raw.combatRole === 'string' ? raw.combatRole : `${input.role} / ${input.controlType} / ${input.combatView}`,
    behaviorLoop: behaviorLoop.length > 0 ? behaviorLoop : baseBehavior,
    phases: entityType === 'Boss' ? (phases.length > 0 ? phases : inferBossPhases(skills)) : phases,
    weakPoints: asStringList(raw.weakPoints).length > 0 ? asStringList(raw.weakPoints) : fallbackWeakPoints,
    counterplay: asStringList(raw.counterplay).length > 0 ? asStringList(raw.counterplay) : fallbackWeakPoints.map(point => `反制: ${point}`),
    aiRules: asStringList(raw.aiRules).length > 0
      ? asStringList(raw.aiRules)
      : entityType === '玩家英雄'
        ? ['玩家主动操控，AI 只用于自动寻路或辅助锁定']
        : ['保持清晰前摇', '优先攻击最近或仇恨最高目标', '低血量或阶段变化时切换行为'],
    dialogueHooks: asStringList(raw.dialogueHooks).length > 0
      ? asStringList(raw.dialogueHooks)
      : entityType.includes('NPC') || entityType === '中立单位'
        ? [`与${input.faction || '所属阵营'}相关的开场对话`, '任务完成后的短句反馈', '战斗前后的情绪变化']
        : [],
    summonRules: asStringList(raw.summonRules).length > 0
      ? asStringList(raw.summonRules)
      : entityType === '召唤物'
        ? ['跟随召唤者目标', '持续时间结束自动消散', '同屏数量受限制']
        : [],
    lootOrRewards: asStringList(raw.lootOrRewards).length > 0
      ? asStringList(raw.lootOrRewards)
      : entityType === 'Boss'
        ? ['首通奖励', '阶段机制素材', '稀有像素装备图纸']
        : entityType.includes('怪物')
          ? ['普通掉落', '少量资源', '关卡进度奖励']
          : [],
  }
}
