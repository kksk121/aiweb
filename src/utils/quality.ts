import { QualityScore, SkillInfo, HeroInfo, HeroFormInput } from '../types'
import { normalizeFormInput } from './formDefaults'

const REQUIRED_MODULES = [
  '核心目标', '画面比例与构图', '顶部主视觉', '标题区域', '图标导航区',
  '下方特效展示区总要求', '技能模块 1', '技能模块 2', '技能模块 3',
  '技能模块 4', '技能模块 5', '视觉风格', '细节要求', '画面质量', '避免内容',
]

export function calculateQuality(
  skills: SkillInfo[],
  imagePrompt: string,
  formInput?: HeroFormInput | null
): QualityScore {
  const input = normalizeFormInput(formInput)
  const expected = expectedSkillCount(input)
  const skillComplete = skills.length === expected ? 100 : Math.min(100, Math.round((skills.length / expected) * 100))

  const visualComplete = skills.length === 0
    ? 0
    : Math.round(
        (skills.filter(s => s.visualDescription && s.visualDescription.trim()).length / skills.length) * 100
      )

  const valuesComplete = skills.length === 0
    ? 0
    : Math.round(
        (skills.filter(s => s.cooldown && s.cooldown.trim() && s.cost && s.cost.trim() && s.values && s.values.trim()).length / skills.length) * 100
      )

  const detectedModules: string[] = []
  const missingModules: string[] = []

  for (const mod of REQUIRED_MODULES) {
    const marker = `【${mod}】`
    if (imagePrompt && imagePrompt.includes(marker)) {
      detectedModules.push(mod)
    } else {
      missingModules.push(mod)
    }
  }

  const moduleScore = REQUIRED_MODULES.length > 0
    ? Math.round((detectedModules.length / REQUIRED_MODULES.length) * 70)
    : 0

  const charCount = imagePrompt ? imagePrompt.length : 0
  let wordScore = 0
  if (charCount >= 1800) {
    wordScore = 30
  } else if (charCount >= 1200) {
    wordScore = 20
  } else if (charCount >= 600) {
    wordScore = 10
  } else if (charCount > 0) {
    wordScore = Math.round((charCount / 600) * 10)
  }

  const promptComplete = moduleScore + wordScore

  return {
    skillComplete,
    visualComplete,
    valuesComplete,
    promptComplete,
    details: { detectedModules, missingModules, charCount, suggestions: [] },
  }
}

function expectedSkillCount(formInput: HeroFormInput) {
  if (formInput.skillStyle === '普通怪 2 技能') return 2
  if (formInput.skillStyle === '3 技能简化') return 3
  if (formInput.skillStyle === '被动 + 主动') return 3
  if (formInput.entityType === '普通怪物') return 2
  if (formInput.entityType === '精英怪物') return 4
  if (formInput.entityType === '召唤物') return 3
  return 5
}

export function generateQualitySuggestions(
  hero: HeroInfo,
  skills: SkillInfo[],
  imagePrompt: string,
  formInput: HeroFormInput
): { type: 'pass' | 'warn' | 'error'; text: string }[] {
  const suggestions: { type: 'pass' | 'warn' | 'error'; text: string }[] = []
  const input = normalizeFormInput(formInput)
  const expected = expectedSkillCount(input)

  // Skill count
  if (skills.length !== expected) {
    suggestions.push({ type: 'warn', text: `技能组织方式和实际技能数量不一致 (${skills.length}/${expected})` })
  } else {
    suggestions.push({ type: 'pass', text: `技能 / 行为数量符合 ${input.skillStyle} (${skills.length}/${expected})` })
  }

  // Ultimate skill
  const hasUltimate = skills.some(s => s.type === '终极技能')
  if (input.entityType === '玩家英雄' && !hasUltimate && skills.length >= 5) {
    suggestions.push({ type: 'error', text: '缺少终极技能' })
  }

  // Values completeness
  const emptyValues = skills.filter(s => !s.values?.trim()).length
  if (emptyValues > 0) {
    suggestions.push({ type: 'warn', text: `${emptyValues} 个技能数值草案为空` })
  } else if (skills.length > 0) {
    suggestions.push({ type: 'pass', text: '数值草案完整' })
  }

  // Visual description completeness
  const emptyVisual = skills.filter(s => !s.visualDescription?.trim()).length
  if (emptyVisual > 0) {
    suggestions.push({ type: 'warn', text: `${emptyVisual} 个技能视觉描述为空` })
  } else if (skills.length > 0) {
    suggestions.push({ type: 'pass', text: '视觉描述完整' })
  }

  // Prompt modules
  const missingModules = REQUIRED_MODULES.filter(m => !imagePrompt?.includes(`【${m}】`))
  if (missingModules.length > 0) {
    suggestions.push({ type: 'warn', text: `提示词缺少 ${missingModules.length} 个模块` })
  } else if (imagePrompt) {
    suggestions.push({ type: 'pass', text: '提示词模块完整 (15/15)' })
  }

  // Role-combat style alignment
  if (input.role === '刺客') {
    if (!input.combatStyles.includes('位移') && !input.combatStyles.includes('爆发')) {
      suggestions.push({ type: 'warn', text: '刺客定位建议包含位移或爆发能力' })
    }
  }
  if (input.role === '坦克') {
    if (!input.combatStyles.includes('控制') && !input.combatStyles.includes('防御')) {
      suggestions.push({ type: 'warn', text: '坦克定位建议具备控制或保护能力' })
    }
  }
  if (input.role === '辅助') {
    if (!input.combatStyles.includes('治疗') && !input.combatStyles.includes('控制')) {
      suggestions.push({ type: 'warn', text: '辅助定位建议包含治疗、控制或增益能力' })
    }
  }

  const joined = `${hero.coreMechanic} ${skills.map(s => `${s.type} ${s.description} ${s.mechanic}`).join(' ')}`
  if (input.entityType === 'Boss' && !/(阶段|狂暴|机制)/.test(joined)) {
    suggestions.push({ type: 'warn', text: 'Boss 设计建议包含阶段变化或狂暴机制。' })
  }
  if (input.entityType === '普通怪物' && skills.length > 4) {
    suggestions.push({ type: 'warn', text: '普通怪物技能过多，可能增加关卡理解成本。' })
  }
  if (input.entityType === '玩家英雄' && skills.length < 5) {
    suggestions.push({ type: 'warn', text: '玩家英雄通常需要更完整的技能组。' })
  }
  if (input.gameType === 'MOBA' && !/(控制|位移|团队|反制|支援|保护)/.test(joined)) {
    suggestions.push({ type: 'warn', text: 'MOBA 角色建议明确团队定位和反制空间。' })
  }
  if (input.gameType === 'Roguelike' && !/(成长|随机|词条|重复|遭遇|巡逻)/.test(joined)) {
    suggestions.push({ type: 'warn', text: 'Roguelike 单位建议体现成长、随机词条或重复遭遇设计。' })
  }
  if (input.entityType.includes('NPC') && input.combatStyles.includes('爆发')) {
    suggestions.push({ type: 'warn', text: 'NPC 设计应确认是否需要承担战斗输出职责。' })
  }

  // Skill similarity check
  if (skills.length >= 2) {
    const names = skills.map(s => s.name)
    const descs = skills.map(s => s.description)
    let similar = false
    for (let i = 0; i < names.length; i++) {
      for (let j = i + 1; j < names.length; j++) {
        if (names[i] === names[j] || descs[i] === descs[j]) {
          similar = true
          break
        }
      }
    }
    if (similar) {
      suggestions.push({ type: 'warn', text: '部分技能名称或描述重复，需要人工检查' })
    }
  }

  // All good
  const hasErrors = suggestions.some(s => s.type === 'error')
  const hasWarnings = suggestions.some(s => s.type === 'warn')
  if (!hasErrors && !hasWarnings) {
    suggestions.push({ type: 'pass', text: '当前方案结构完整，可以进入策划讨论阶段' })
  }

  return suggestions
}
