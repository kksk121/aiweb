import { HeroInfo, SkillInfo, HeroFormInput } from '../types'
import { getUnitLabels, normalizeFormInput } from './formDefaults'

const REQUIRED_SECTIONS = [
  '核心目标', '画面比例与构图', '顶部主视觉', '标题区域', '图标导航区',
  '下方特效展示区总要求', '技能模块 1', '技能模块 2', '技能模块 3',
  '技能模块 4', '技能模块 5', '视觉风格', '细节要求', '画面质量', '避免内容',
]

export function getMissingPromptSections(prompt: string): string[] {
  return REQUIRED_SECTIONS.filter(s => !prompt.includes(`【${s}】`))
}

function generateSectionContent(
  section: string,
  hero: HeroInfo,
  skills: SkillInfo[],
  formInput: HeroFormInput
): string {
  const input = normalizeFormInput(formInput)
  const labels = getUnitLabels(input.entityType)
  const themes = formInput.theme.split(/[、,，]/).map(t => t.trim())
  const mainTheme = themes[0] || '元素'
  const moduleHint = input.entityType === 'Boss'
    ? '阶段机制、大范围攻击、弱点窗口、狂暴状态'
    : input.entityType.includes('怪物')
      ? '攻击动作、巡逻、追击、命中反馈、死亡特效'
      : input.entityType.includes('NPC') || input.entityType === '中立单位'
        ? '对话、支援、治疗、引导、剧情表现'
        : input.entityType === '召唤物'
          ? '召唤出现、跟随、协同攻击、消散'
          : '技能释放、角色动作、战斗特效'

  const sectionTemplates: Record<string, string> = {
    '核心目标': `生成一张面向游戏策划的"${labels.doc}"，用于展示${input.entityType}"${hero.name} · ${hero.title}"的完整视觉和机制方案。游戏类型为${input.gameType}，控制方式为${input.controlType}，目标受众为游戏策划和美术团队，需要清晰展示${moduleHint}。`,

    '画面比例与构图': `画面比例: 3:4竖版构图(1024x1365)。整体布局: 上方1/4为${input.entityType}主视觉区域，中间1/5为技能/行为/阶段图标导航区，下方3/5为5个像素风展示模块。战斗视角为${input.combatView}，各区域之间使用像素风暗金色分隔线区分。`,

    '顶部主视觉': `${input.entityType}"${hero.name}"的全身像素风立绘，${hero.role}定位，体型/威胁等级为${input.sizeLevel}。角色处于符合${input.designGoal}的姿态，背景为${hero.worldview}风格场景。主视觉周围环绕${mainTheme}主题光效，像素风格粒子点缀。`,

    '标题区域': `主标题: "${hero.name} · ${hero.title}"，使用像素风格字体，暗金色描边，带轻微发光效果。副标题: "${input.gameType} · ${input.entityType} · ${hero.role} · ${input.designGoal}"，字号较小，灰色调。`,

    '图标导航区': `横向排列技能/行为/阶段图标:\n${skills.map((s, i) => `${i + 1}. ${s.name}(${s.type})`).join('\n')}\n技能组织方式为${input.skillStyle}。每个图标为32x32像素风图标，带暗色边框和高亮选中效果。`,

    '下方特效展示区总要求': `每个模块占据画面约1/5高度。左侧为图标(64x64像素)，右侧为名称、机制和数值草案，下方为像素风特效预览图。所有特效使用${mainTheme}主题色系，重点体现${moduleHint}，复杂度为${input.complexity}。`,

    '视觉风格': `pixel art, 像素边缘清晰, 像素游戏技能特效设计板, 像素风 UI, 像素网格, retro game style, 16-bit aesthetic。整体色调: ${hero.worldview === '暗黑奇幻' ? '暗色系为主，暗红、暗金作为点缀' : hero.worldview === '科幻' ? '深蓝、霓虹色为主，科技感' : hero.worldview === '蒸汽朋克' ? '铜色、棕色为主，复古工业感' : '根据世界观调整'}。边框风格: 像素风暗金色边框，4px像素描边。`,

    '细节要求': `- 所有元素必须是像素风格，边缘清晰，无模糊效果\n- 特效动画帧建议: 4-8帧像素动画\n- 色彩使用限制在32色以内，保持像素风复古感\n- 每个模块需要体现${mainTheme}元素和${input.entityType}身份\n- Boss 需要阶段与弱点，怪物需要行为循环，NPC 需要剧情/支援表现，召唤物需要跟随与消散`,

    '画面质量': `- 分辨率: 1024x1365 (3:4比例)\n- 像素密度: 每个像素块清晰可见\n- 色彩饱和度: 适中，不过度鲜艳\n- 对比度: 高对比度，突出特效层次\n- 整体画面清晰锐利，适合缩放查看细节`,

    '避免内容': `- 避免写实风格或3D渲染效果\n- 避免模糊的渐变和光影\n- 避免现代UI设计元素\n- 避免与${hero.worldview}世界观不符的元素\n- 避免过于复杂的构图导致像素风格不清晰\n- 避免使用照片素材或写实纹理`,
  }

  // Skill module templates
  const skillMatch = section.match(/技能模块 (\d)/)
  if (skillMatch) {
    const idx = parseInt(skillMatch[1]) - 1
    if (skills[idx]) {
      const s = skills[idx]
      return `模块名称: ${s.name}\n模块类型: ${s.type}\n视觉描述: ${s.visualDescription}\n机制重点: ${s.mechanic}\n特效要求: 像素风粒子效果, ${mainTheme}光芒扩散, 体现${moduleHint}。冷却${s.cooldown}，消耗${s.cost}。`
    }
    return `${mainTheme}主题${input.entityType}模块的像素风展示，补充${moduleHint}，包含粒子效果、动作前摇、反馈和反制提示。`
  }

  return sectionTemplates[section] || `${section}相关内容，体现${hero.worldview}世界观和${mainTheme}主题元素。`
}

export function repairPromptWithTemplate(
  prompt: string,
  hero: HeroInfo,
  skills: SkillInfo[],
  formInput: HeroFormInput
): string {
  const missing = getMissingPromptSections(prompt)
  if (missing.length === 0) return prompt

  let repaired = prompt

  for (const section of missing) {
    const content = generateSectionContent(section, hero, skills, formInput)
    repaired += `\n\n【${section}】\n${content}`
  }

  return repaired
}
