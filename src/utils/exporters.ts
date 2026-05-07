import { ExportPayload, HeroInfo, SkillInfo } from '../types'
import { getUnitLabels, normalizeFormInput } from './formDefaults'

function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function getDateStr(): string {
  const d = new Date()
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
}

function skillToMd(s: SkillInfo, idx: number): string {
  const label = idx === 0 ? '被动' : idx === 4 ? '终极' : `技能${idx}`
  return `### ${label}: ${s.name}
- 类型: ${s.type}
- 描述: ${s.description}
- 机制: ${s.mechanic}
- 冷却: ${s.cooldown}
- 消耗: ${s.cost}
- 数值: ${s.values}
- 像素风视觉: ${s.visualDescription}`
}

function unitProfileToMd(payload: ExportPayload): string {
  const profile = payload.unitProfile
  if (!profile) return ''
  const phases = profile.phases.length > 0
    ? `\n### 阶段机制\n${profile.phases.map(p => `- ${p.name}: 触发 ${p.trigger}；行为 ${p.behavior}；弱点 ${p.weakPoint}`).join('\n')}`
    : ''
  const behavior = profile.behaviorLoop.length > 0
    ? `\n### 行为循环 / AI 节奏\n${profile.behaviorLoop.map(b => `- ${b.name}: 触发 ${b.trigger}；行动 ${b.action}；反制 ${b.counterplay}`).join('\n')}`
    : ''
  return `## 结构化单位方案
- 生成对象: ${profile.entityType}
- 方案摘要: ${profile.designSummary}
- 战斗职责: ${profile.combatRole}
- 弱点 / 破绽: ${profile.weakPoints.join('、') || '暂无'}
- 反制方式: ${profile.counterplay.join('、') || '暂无'}
- AI 规则: ${profile.aiRules.join('、') || '暂无'}
- 对话钩子: ${profile.dialogueHooks.join('、') || '暂无'}
- 召唤规则: ${profile.summonRules.join('、') || '暂无'}
- 掉落 / 奖励: ${profile.lootOrRewards.join('、') || '暂无'}
${phases}
${behavior}
`
}

export function exportMarkdown(payload: ExportPayload) {
  const { hero, skills, imagePrompt } = payload
  const input = normalizeFormInput(payload.formInput)
  const labels = getUnitLabels(input.entityType)
  const md = `# ${hero.name} · ${hero.title}

${labels.doc} | 生成模式: ${payload.mode}

## 基础信息
- 定位: ${hero.role}
- 世界观: ${hero.worldview}
- 核心机制: ${hero.coreMechanic}
- 外观描述: ${hero.appearance}

## 设计参数
- 游戏类型: ${input.gameType}
- 生成对象: ${input.entityType}
- 控制方式: ${input.controlType}
- 战斗视角: ${input.combatView}
- 设计目标: ${input.designGoal}
- 机制复杂度: ${input.complexity}
- 阵营 / 归属: ${input.faction || '未指定'}
- 体型 / 威胁等级: ${input.sizeLevel}
- 资源系统: ${input.resourceType}
- 技能组织方式: ${input.skillStyle}
- 角色主题: ${input.theme}
- 战斗风格: ${input.combatStyles.join('、')}
- 输出类型: ${input.outputType}

## ${labels.skills}

${unitProfileToMd(payload)}

${skills.map((s, i) => skillToMd(s, i)).join('\n\n')}

## 生图提示词

${imagePrompt}
`
  downloadFile(`pixel-unit-${hero.name}-${getDateStr()}.md`, md, 'text/markdown')
}

export function exportJSON(payload: ExportPayload) {
  const packageData = {
    ...payload,
    appVersion: payload.appVersion || 'demo-v1',
  }
  const json = JSON.stringify(packageData, null, 2)
  downloadFile(`pixel-unit-${payload.hero.name}-${getDateStr()}.json`, json, 'application/json')
}

export function exportPromptTxt(heroName: string, prompt: string) {
  downloadFile(`pixel-unit-prompt-${heroName}-${getDateStr()}.txt`, prompt, 'text/plain')
}
