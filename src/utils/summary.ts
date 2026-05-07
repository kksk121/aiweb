import { SummaryPayload } from '../types'
import { getUnitLabels } from './formDefaults'

export function buildHeroSummary({ hero, skills, imagePrompt, formInput }: SummaryPayload) {
  const labels = getUnitLabels(formInput?.entityType)
  return [
    `${labels.unit}：${hero.name} - ${hero.title}`,
    `定位：${hero.role}`,
    `世界观：${hero.worldview}`,
    `核心机制：${hero.coreMechanic}`,
    formInput ? `生成对象：${formInput.entityType} / ${formInput.gameType}` : '',
    `技能/能力：${skills.map(skill => skill.name).join('、')}`,
    `提示词字数：${imagePrompt.length}`,
  ].filter(Boolean).join('\n')
}
