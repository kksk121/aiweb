import { HeroFormInput } from '../types'

export const GAME_TYPE_OPTIONS = ['MOBA', 'ARPG', 'Roguelike', '回合制 RPG', '横版动作', '塔防', '战棋', '卡牌 RPG', '生存冒险']
export const ENTITY_TYPE_OPTIONS = ['玩家英雄', '友方 NPC', '敌方 NPC', '普通怪物', '精英怪物', 'Boss', '召唤物', '中立单位']
export const CONTROL_TYPE_OPTIONS = ['玩家操控', 'AI 控制', '半自动', '剧情控制', '环境触发']
export const COMBAT_VIEW_OPTIONS = ['俯视角', '横版', '侧视角', '回合制格子', '卡牌界面', '塔防路径', '2D 平面战斗', '近似 MOBA 视角']
export const DESIGN_GOAL_OPTIONS = ['原型展示', '可落地数值草案', 'Boss 机制设计', '普通关卡怪物', '教学关卡单位', '高难挑战单位', '剧情角色设定', '技能特效展示']
export const COMPLEXITY_OPTIONS = ['简单', '标准', '复杂', '高难']
export const SIZE_LEVEL_OPTIONS = ['小型', '中型', '大型', '巨型', '首领级']
export const RESOURCE_TYPE_OPTIONS = ['无资源', '法力', '能量', '怒气', '冷却制', '弹药', '充能', '护盾值', '生命消耗']
export const SKILL_STYLE_OPTIONS = ['标准 5 技能', '3 技能简化', 'Boss 多阶段', '普通怪 2 技能', '被动 + 主动', '光环 + 召唤', '远程投射', '近战连招']

export function defaultControlType(entityType: string) {
  if (entityType === '玩家英雄') return '玩家操控'
  if (entityType === '召唤物') return '半自动'
  return 'AI 控制'
}

export function defaultSizeLevel(entityType: string) {
  if (entityType === '普通怪物') return '小型'
  if (entityType === 'Boss') return '首领级'
  return '中型'
}

export function normalizeFormInput(input: Partial<HeroFormInput> | null | undefined): HeroFormInput {
  const entityType = input?.entityType || '玩家英雄'
  const skillStyle = input?.skillStyle || '标准 5 技能'
  const skillCount =
    typeof input?.skillCount === 'number'
      ? input.skillCount
      : skillStyle === '普通怪 2 技能'
        ? 2
        : skillStyle === '3 技能简化' || skillStyle === '被动 + 主动'
          ? 3
          : 5

  return {
    gameType: input?.gameType || 'ARPG',
    entityType,
    controlType: input?.controlType || defaultControlType(entityType),
    combatView: input?.combatView || '俯视角',
    designGoal: input?.designGoal || '原型展示',
    complexity: input?.complexity || '标准',
    faction: input?.faction || '',
    sizeLevel: input?.sizeLevel || defaultSizeLevel(entityType),
    resourceType: input?.resourceType || '冷却制',
    skillStyle,
    theme: input?.theme || '火焰、乌鸦',
    role: input?.role || '刺客',
    combatStyles: Array.isArray(input?.combatStyles) && input.combatStyles.length > 0 ? input.combatStyles : ['爆发', '位移', '持续输出'],
    worldview: input?.worldview || '暗黑奇幻',
    artStyle: input?.artStyle || '像素风',
    skillCount,
    intensity: input?.intensity || '标准',
    outputType: input?.outputType || '技能特效设计稿',
  }
}

export function getUnitLabels(entityType?: string) {
  if (entityType === 'Boss') {
    return { unit: 'Boss', doc: 'Boss 设计文档', base: 'Boss 基础信息', name: 'Boss 名称', title: 'Boss 称号', role: 'Boss 定位', skills: '阶段与技能设计' }
  }
  if (entityType === '普通怪物' || entityType === '精英怪物') {
    return { unit: '怪物', doc: '怪物设计文档', base: '怪物基础信息', name: '怪物名称', title: '怪物类型', role: '怪物定位', skills: '攻击 / 行为设计' }
  }
  if (entityType === '友方 NPC' || entityType === '敌方 NPC' || entityType === '中立单位') {
    return { unit: 'NPC', doc: 'NPC 设计文档', base: 'NPC 基础信息', name: 'NPC 名称', title: 'NPC 身份', role: 'NPC 定位', skills: 'NPC 行为 / 能力设计' }
  }
  if (entityType === '召唤物') {
    return { unit: '召唤物', doc: '召唤物设计文档', base: '召唤物基础信息', name: '召唤物名称', title: '召唤物类型', role: '召唤物定位', skills: '协同能力设计' }
  }
  return { unit: '英雄', doc: '英雄设计文档', base: '英雄基础信息', name: '英雄名称', title: '英雄称号', role: '英雄定位', skills: '技能设计' }
}
