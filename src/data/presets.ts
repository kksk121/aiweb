import { HeroFormInput } from '../types'
import { normalizeFormInput } from '../utils/formDefaults'

export interface Preset {
  name: string
  icon: string
  data: HeroFormInput
}

function preset(data: Partial<HeroFormInput>): HeroFormInput {
  return normalizeFormInput({ artStyle: '像素风', skillCount: 5, intensity: '标准', outputType: '技能特效设计稿', ...data })
}

export const PRESETS: Preset[] = [
  {
    name: '火焰乌鸦刺客',
    icon: '🔥',
    data: preset({
      gameType: 'ARPG',
      entityType: '玩家英雄',
      theme: '火焰、乌鸦',
      role: '刺客',
      combatStyles: ['爆发', '位移', '持续输出'],
      worldview: '暗黑奇幻',
      faction: '深渊教团',
      skillStyle: '标准 5 技能',
    }),
  },
  {
    name: '冰霜机械坦克',
    icon: '🧊',
    data: preset({
      gameType: 'ARPG',
      entityType: '玩家英雄',
      theme: '冰霜、机械',
      role: '坦克',
      combatStyles: ['控制', '防御', '持续输出'],
      worldview: '蒸汽朋克',
      faction: '机械城邦',
      skillStyle: '标准 5 技能',
    }),
  },
  {
    name: '影子灵魂辅助',
    icon: '👻',
    data: preset({
      gameType: 'MOBA',
      entityType: '玩家英雄',
      combatView: '近似 MOBA 视角',
      theme: '影子、灵魂',
      role: '辅助',
      combatStyles: ['治疗', '控制', '位移'],
      worldview: '东方妖怪',
      faction: '灵渡神社',
      skillStyle: '标准 5 技能',
    }),
  },
  {
    name: '雷电法王',
    icon: '⚡',
    data: preset({
      gameType: 'MOBA',
      entityType: '玩家英雄',
      combatView: '近似 MOBA 视角',
      theme: '雷电、星辰',
      role: '法师',
      combatStyles: ['爆发', '控制', '持续输出'],
      worldview: '科幻',
      faction: '轨道议会',
      resourceType: '法力',
      skillStyle: '标准 5 技能',
    }),
  },
  {
    name: '毒雾藤蔓射手',
    icon: '☠',
    data: preset({
      gameType: 'Roguelike',
      entityType: '玩家英雄',
      theme: '毒雾、藤蔓',
      role: '射手',
      combatStyles: ['持续输出', '控制'],
      worldview: '废土',
      faction: '荒原猎团',
      skillStyle: '标准 5 技能',
    }),
  },
  {
    name: '熔岩巨兽 Boss',
    icon: '🌋',
    data: preset({
      gameType: 'ARPG',
      entityType: 'Boss',
      controlType: 'AI 控制',
      designGoal: 'Boss 机制设计',
      sizeLevel: '首领级',
      theme: '熔岩、巨兽',
      role: '机制型 Boss',
      combatStyles: ['群体压制', '阶段变化', '控制'],
      worldview: '暗黑奇幻',
      faction: '地心裂谷',
      resourceType: '怒气',
      skillStyle: 'Boss 多阶段',
    }),
  },
  {
    name: '机械巡逻怪',
    icon: '🤖',
    data: preset({
      gameType: 'Roguelike',
      entityType: '普通怪物',
      controlType: 'AI 控制',
      designGoal: '普通关卡怪物',
      sizeLevel: '小型',
      theme: '机械、警戒灯',
      role: '远程怪',
      combatStyles: ['追击', '远程投射', '逃跑'],
      worldview: '科幻',
      faction: '失控工厂',
      resourceType: '弹药',
      skillStyle: '普通怪 2 技能',
      skillCount: 2,
    }),
  },
  {
    name: '森林治疗 NPC',
    icon: '🌿',
    data: preset({
      gameType: '回合制 RPG',
      entityType: '友方 NPC',
      controlType: 'AI 控制',
      combatView: '回合制格子',
      designGoal: '剧情角色设定',
      theme: '森林、治愈',
      role: '辅助',
      combatStyles: ['治疗', '防御'],
      worldview: '东方妖怪',
      faction: '森林守护者',
      resourceType: '法力',
      skillStyle: '被动 + 主动',
      skillCount: 3,
    }),
  },
]
