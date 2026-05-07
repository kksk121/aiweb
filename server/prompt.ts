import { HeroFormInput } from './schema.js'

export function buildSystemPrompt(): string {
  return `你是一个游戏战斗策划助手和游戏美术提示词生成器。
你必须只返回纯 JSON，不要返回任何解释文字、不要返回 markdown、不要返回 code block。
JSON 中所有字符串值都必须使用中文（imagePrompt 中的技术术语可保留英文）。`
}

function skillCountRule(input: HeroFormInput) {
  if (input.skillStyle === '普通怪 2 技能') return '生成 2 个技能/行为'
  if (input.skillStyle === '3 技能简化') return '生成 3 个技能'
  if (input.skillStyle === '被动 + 主动') return '生成 2-3 个能力'
  if (input.skillStyle === 'Boss 多阶段') return '生成 5 个技能/阶段，type 中必须体现阶段、机制、狂暴或终结'
  return '生成 5 个技能'
}

export function buildUserPrompt(input: HeroFormInput): string {
  return `请根据以下角色 / 单位设计参数，生成一个完整的像素风单位方案。请根据生成对象 entityType 决定设计方式，不要把所有对象都写成玩家英雄。

## 输入参数
- 游戏类型 gameType: ${input.gameType}
- 生成对象 entityType: ${input.entityType}
- 控制方式 controlType: ${input.controlType}
- 战斗视角 combatView: ${input.combatView}
- 设计目标 designGoal: ${input.designGoal}
- 机制复杂度 complexity: ${input.complexity}
- 阵营 / 归属 faction: ${input.faction || '未指定'}
- 体型 / 威胁等级 sizeLevel: ${input.sizeLevel}
- 资源系统 resourceType: ${input.resourceType}
- 技能组织方式 skillStyle: ${input.skillStyle} (${skillCountRule(input)})
- 角色主题: ${input.theme}
- 角色定位: ${input.role}
- 战斗风格: ${input.combatStyles.join('、')}
- 世界观: ${input.worldview}
- 美术风格: ${input.artStyle}
- 生成强度: ${input.intensity}
- 输出类型: ${input.outputType}

## 生成对象规则
- 玩家英雄: 输出标准英雄设计。标准 5 技能优先 1 被动 + 3 普通 + 1 终极。
- 普通怪物: 不要写成玩家英雄。包含巡逻、发现玩家、追击、拉开距离、低血量逃跑等行为逻辑；技能 2-3 个，简单清晰，可在关卡中反复出现；必须体现弱点或反制方式。
- 精英怪物: 技能 3-4 个，需要一个强化机制和明显反制窗口。
- Boss: 必须包含阶段机制、阶段转换、大范围压制技能、弱点或安全窗口。技能 5 个左右，不要只写普通英雄技能。
- 友方 NPC: 偏支援、剧情、引导、治疗或增益，可包含非战斗能力。
- 敌方 NPC: 兼具角色设定和战斗技能，可以比普通怪复杂，但不要像玩家英雄那样完全对称。
- 召唤物: 强调持续时间、召唤限制、协同攻击、跟随逻辑和消散表现。

## 基础信息
仍然使用 hero 字段承载基础信息。即使生成对象是 Boss / 怪物 / NPC / 召唤物，也把名称放入 hero.name，身份或称号放入 hero.title。
coreMechanic 必须体现 entityType、gameType、controlType、combatView、designGoal、skillStyle。Boss 必须写阶段变化、弱点和战斗节奏；怪物必须写 AI 行为和反制点。

## 技能设计
${skillCountRule(input)}。每个技能需要有名称、类型、描述、机制说明、冷却时间、消耗、数值草案、像素风视觉描述。
技能类型可根据对象使用: 被动技能、技能 1、普通技能、行为技能、阶段技能、机制技能、强化机制、弱点机制、狂暴技能、终结技能、支援技能、剧情表现等。

## 生图提示词 imagePrompt
这是一段用于生成像素风角色 / 单位设计稿的完整提示词，必须严格包含以下 15 个标题模块，每个模块内容详细、具体、有创意，总长度必须 >= 1800 字符。
提示词中必须体现 gameType、entityType、controlType、combatView、designGoal、skillStyle、角色主题 theme、世界观 worldview 和 pixel art。

必须包含的 15 个标题（使用中文方括号包裹）:
【核心目标】
【画面比例与构图】
【顶部主视觉】
【标题区域】
【图标导航区】
【下方特效展示区总要求】
【技能模块 1】
【技能模块 2】
【技能模块 3】
【技能模块 4】
【技能模块 5】
【视觉风格】
【细节要求】
【画面质量】
【避免内容】

模块写法:
- 玩家英雄: 技能模块强调技能释放、角色动作、战斗特效。
- Boss: 技能模块强调阶段机制、大范围攻击、弱点窗口、狂暴状态和终结技。
- 普通怪物: 技能模块强调攻击动作、巡逻、追击、命中反馈、死亡特效。
- NPC: 技能模块强调对话、支援、治疗、引导、剧情表现。
- 召唤物: 技能模块强调召唤出现、跟随、协同攻击、消散。
美术风格为像素风时，提示词中必须包含: pixel art, 像素边缘清晰, 像素游戏技能特效设计板, 像素风 UI, 像素网格

## 输出格式
严格返回以下 JSON 结构，不要包含任何其他内容：

{
  "hero": {
    "name": "单位名称",
    "title": "单位称号或类型",
    "role": "${input.role}",
    "worldview": "${input.worldview}",
    "coreMechanic": "核心机制描述",
    "appearance": "外观描述"
  },
  "skills": [
    {
      "name": "技能名称",
      "type": "技能类型",
      "description": "技能描述",
      "mechanic": "机制说明",
      "cooldown": "冷却时间或触发条件",
      "cost": "消耗或限制",
      "values": "数值草案",
      "visualDescription": "像素风视觉描述"
    }
  ],
  "unitProfile": {
    "entityType": "${input.entityType}",
    "designSummary": "一句话说明该单位的用途、战斗节奏和设计目标",
    "combatRole": "战斗定位 / AI 控制方式 / 场景作用",
    "behaviorLoop": [
      { "name": "行为步骤", "trigger": "触发条件", "action": "执行行为", "counterplay": "玩家反制方式" }
    ],
    "phases": [
      { "name": "阶段名称", "trigger": "阶段触发条件", "behavior": "阶段行为变化", "weakPoint": "弱点或安全窗口" }
    ],
    "weakPoints": ["弱点或破绽"],
    "counterplay": ["玩家可用的反制方法"],
    "aiRules": ["AI 行为规则"],
    "dialogueHooks": ["NPC 或剧情单位可用的对话钩子，没有则返回空数组"],
    "summonRules": ["召唤物规则，没有则返回空数组"],
    "lootOrRewards": ["掉落或奖励建议，没有则返回空数组"]
  },
  "imagePrompt": "完整的中文长提示词，必须包含全部 15 个【标题】模块，总长度 >=1800 字符"
}`
}

export function buildImagePromptOnlyPrompt(
  heroData: { name: string; title: string; role: string; worldview: string; coreMechanic: string; appearance: string },
  skillsData: Array<{ name: string; type: string; description: string; mechanic: string; cooldown: string; cost: string; values: string; visualDescription: string }>,
  input: HeroFormInput
): string {
  const skillsDesc = skillsData.map((s, i) =>
    `${i + 1}. [${s.type}] ${s.name}: ${s.description} | 机制: ${s.mechanic} | 视觉: ${s.visualDescription}`
  ).join('\n')

  return `请根据以下已有的角色 / 单位和技能信息，重新生成一段高质量的生图提示词（imagePrompt）。请根据 entityType 决定提示词写法，不要把 Boss、怪物、NPC 或召唤物写成普通玩家英雄。

## 单位信息
- 名称: ${heroData.name} · ${heroData.title}
- 定位: ${heroData.role}
- 世界观: ${heroData.worldview}
- 核心机制: ${heroData.coreMechanic}
- 外观: ${heroData.appearance}

## 技能 / 行为列表
${skillsDesc}

## 设计参数
- 游戏类型 gameType: ${input.gameType}
- 生成对象 entityType: ${input.entityType}
- 控制方式 controlType: ${input.controlType}
- 战斗视角 combatView: ${input.combatView}
- 设计目标 designGoal: ${input.designGoal}
- 机制复杂度 complexity: ${input.complexity}
- 阵营 / 归属 faction: ${input.faction || '未指定'}
- 体型 / 威胁等级 sizeLevel: ${input.sizeLevel}
- 资源系统 resourceType: ${input.resourceType}
- 技能组织方式 skillStyle: ${input.skillStyle}
- 角色主题: ${input.theme}
- 战斗风格: ${input.combatStyles.join('、')}
- 世界观: ${input.worldview}
- 美术风格: ${input.artStyle}
- 生成强度: ${input.intensity}

## 要求
imagePrompt 必须严格包含以下 15 个标题模块，总长度 >=1800 字符：
【核心目标】【画面比例与构图】【顶部主视觉】【标题区域】【图标导航区】【下方特效展示区总要求】【技能模块 1】【技能模块 2】【技能模块 3】【技能模块 4】【技能模块 5】【视觉风格】【细节要求】【画面质量】【避免内容】

每个模块至少 80-120 字，具体、有画面感。Boss 的模块强调阶段、弱点、狂暴和安全窗口；普通怪强调巡逻、追击、攻击前摇和死亡反馈；NPC 强调剧情、支援、治疗或引导；召唤物强调出现、跟随、协同攻击和消散。
美术风格为像素风时必须包含: pixel art, 像素边缘清晰, 像素游戏技能特效设计板, 像素风 UI, 像素网格

## 输出格式
严格返回以下 JSON：
{
  "imagePrompt": "完整的中文长提示词"
}`
}
