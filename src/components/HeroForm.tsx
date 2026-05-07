import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { HeroFormInput, GenerationMode } from '../types'
import { PRESETS } from '../data/presets'
import {
  COMBAT_VIEW_OPTIONS,
  COMPLEXITY_OPTIONS,
  CONTROL_TYPE_OPTIONS,
  DESIGN_GOAL_OPTIONS,
  ENTITY_TYPE_OPTIONS,
  GAME_TYPE_OPTIONS,
  RESOURCE_TYPE_OPTIONS,
  SIZE_LEVEL_OPTIONS,
  SKILL_STYLE_OPTIONS,
  defaultControlType,
  defaultSizeLevel,
  normalizeFormInput,
} from '../utils/formDefaults'

interface Props {
  onMockGenerate: (input: HeroFormInput) => void
  onAIGenerate: (input: HeroFormInput) => void
  isAIGenerating: boolean
  aiError: string | null
  initialInput?: HeroFormInput | null
  initialMode?: GenerationMode | null
}

const HERO_ROLE_OPTIONS = ['刺客', '法师', '坦克', '辅助', '射手', '战士']
const UNIT_ROLE_OPTIONS = ['近战怪', '远程怪', '控制怪', '召唤怪', '爆发怪', '防御怪', '机制型 Boss', '输出型 Boss', '召唤型 Boss', '生存压迫型 Boss']
const COMBAT_STYLE_OPTIONS = ['爆发', '控制', '召唤', '治疗', '持续输出', '位移', '防御', '群体压制', '追击', '逃跑', '阶段变化', '远程投射']
const WORLDVIEW_OPTIONS = ['暗黑奇幻', '东方妖怪', '废土', '科幻', '蒸汽朋克']
const INTENSITY_OPTIONS = ['保守', '标准', '夸张']
const OUTPUT_TYPE_OPTIONS = ['技能特效设计稿', '英雄设定海报', '技能图标设计稿']

export default function HeroForm({ onMockGenerate, onAIGenerate, isAIGenerating, aiError, initialInput, initialMode }: Props) {
  const initial = normalizeFormInput(initialInput)
  const [gameType, setGameType] = useState(initial.gameType)
  const [entityType, setEntityType] = useState(initial.entityType)
  const [controlType, setControlType] = useState(initial.controlType)
  const [combatView, setCombatView] = useState(initial.combatView)
  const [designGoal, setDesignGoal] = useState(initial.designGoal)
  const [complexity, setComplexity] = useState(initial.complexity)
  const [faction, setFaction] = useState(initial.faction)
  const [sizeLevel, setSizeLevel] = useState(initial.sizeLevel)
  const [resourceType, setResourceType] = useState(initial.resourceType)
  const [skillStyle, setSkillStyle] = useState(initial.skillStyle)
  const [theme, setTheme] = useState(initial.theme)
  const [role, setRole] = useState(initial.role)
  const [combatStyles, setCombatStyles] = useState<string[]>(initial.combatStyles)
  const [worldview, setWorldview] = useState(initial.worldview)
  const [intensity, setIntensity] = useState(initial.intensity)
  const [outputType, setOutputType] = useState(initial.outputType)
  const [genMode, setGenMode] = useState<GenerationMode>(initialMode || 'ai')
  const [isMockGenerating, setIsMockGenerating] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)

  useEffect(() => {
    if (!initialInput) return
    const next = normalizeFormInput(initialInput)
    setGameType(next.gameType)
    setEntityType(next.entityType)
    setControlType(next.controlType)
    setCombatView(next.combatView)
    setDesignGoal(next.designGoal)
    setComplexity(next.complexity)
    setFaction(next.faction)
    setSizeLevel(next.sizeLevel)
    setResourceType(next.resourceType)
    setSkillStyle(next.skillStyle)
    setTheme(next.theme)
    setRole(next.role)
    setCombatStyles(next.combatStyles)
    setWorldview(next.worldview)
    setIntensity(next.intensity)
    setOutputType(next.outputType)
  }, [initialInput])

  useEffect(() => {
    if (initialMode === 'ai' || initialMode === 'mock') {
      setGenMode(initialMode)
    }
  }, [initialMode])

  const toggleCombatStyle = (style: string) => {
    setCombatStyles(prev =>
      prev.includes(style) ? prev.filter(s => s !== style) : [...prev, style]
    )
  }

  const buildInput = (): HeroFormInput => normalizeFormInput({
    gameType, entityType, controlType, combatView, designGoal, complexity, faction, sizeLevel,
    resourceType, skillStyle, theme, role, combatStyles, worldview,
    artStyle: '像素风', intensity, outputType,
  })

  const handleGenerate = () => {
    if (genMode === 'ai') {
      onAIGenerate(buildInput())
    } else {
      setIsMockGenerating(true)
      setTimeout(() => {
        onMockGenerate(buildInput())
        setIsMockGenerating(false)
      }, 800)
    }
  }

  const handlePreset = (data: HeroFormInput) => {
    const next = normalizeFormInput(data)
    setGameType(next.gameType)
    setEntityType(next.entityType)
    setControlType(next.controlType)
    setCombatView(next.combatView)
    setDesignGoal(next.designGoal)
    setComplexity(next.complexity)
    setFaction(next.faction)
    setSizeLevel(next.sizeLevel)
    setResourceType(next.resourceType)
    setSkillStyle(next.skillStyle)
    setTheme(next.theme)
    setRole(next.role)
    setCombatStyles(next.combatStyles)
    setWorldview(next.worldview)
    setIntensity(next.intensity)
    setOutputType(next.outputType)
  }

  const handleEntityTypeChange = (value: string) => {
    setEntityType(value)
    setControlType(defaultControlType(value))
    setSizeLevel(defaultSizeLevel(value))
    if (value === 'Boss') {
      setDesignGoal('Boss 机制设计')
      setSkillStyle('Boss 多阶段')
      if (!UNIT_ROLE_OPTIONS.includes(role)) setRole('机制型 Boss')
    } else if (value === '普通怪物') {
      setDesignGoal('普通关卡怪物')
      setSkillStyle('普通怪 2 技能')
      if (!UNIT_ROLE_OPTIONS.includes(role)) setRole('近战怪')
    } else if (value.includes('NPC')) {
      setDesignGoal(value === '友方 NPC' ? '剧情角色设定' : '原型展示')
      setSkillStyle('被动 + 主动')
    } else if (value === '玩家英雄') {
      setSkillStyle('标准 5 技能')
      if (!HERO_ROLE_OPTIONS.includes(role)) setRole('战士')
    }
  }

  const isBusy = isMockGenerating || isAIGenerating
  const roleOptions = entityType === '玩家英雄' || entityType.includes('NPC') || entityType === '召唤物'
    ? [...HERO_ROLE_OPTIONS, ...UNIT_ROLE_OPTIONS]
    : [...UNIT_ROLE_OPTIONS, ...HERO_ROLE_OPTIONS]

  return (
    <div className="w-full lg:w-[360px] flex-shrink-0 lg:sticky lg:top-6 lg:self-start lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto scrollbar-thin">
      <div className="bg-dark-700 rounded-lg pixel-border p-4">
        <h2 className="pixel-text text-fire-400 mb-3 text-xs flex items-center gap-2">
          ⚔ 角色 / 单位设计面板
        </h2>

        <div className="space-y-2.5">
          {/* 快速预设 */}
          <div>
            <label className="block text-[11px] text-gray-500 mb-1.5 font-medium">快速预设</label>
            <div className="flex flex-wrap gap-1">
              {PRESETS.map(preset => (
                <button
                  key={preset.name}
                  onClick={() => handlePreset(preset.data)}
                  className="px-2 py-1 rounded text-[10px] bg-dark-800 border border-dark-600 text-gray-400 hover:border-fire-500 hover:text-fire-400 transition-all"
                >
                  {preset.icon} {preset.name}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-dark-600/50" />

          {/* 生成模式 */}
          <div>
            <label className="block text-[11px] text-gray-400 mb-1 font-medium">生成模式</label>
            <div className="flex bg-dark-800 rounded border border-dark-600 overflow-hidden">
              <button
                onClick={() => setGenMode('ai')}
                className={`flex-1 py-1.5 text-xs font-medium transition-all ${
                  genMode === 'ai' ? 'bg-fire-600 text-white' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                ⚡ AI 生成
              </button>
              <button
                onClick={() => setGenMode('mock')}
                className={`flex-1 py-1.5 text-xs font-medium transition-all ${
                  genMode === 'mock' ? 'bg-blue-600/80 text-white' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                🎲 本地 Mock
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Field label="游戏类型">
              <select value={gameType} onChange={e => setGameType(e.target.value)} className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-fire-500 transition-colors">
                {GAME_TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </Field>
            <Field label="生成对象">
              <select value={entityType} onChange={e => handleEntityTypeChange(e.target.value)} className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-fire-500 transition-colors">
                {ENTITY_TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </Field>
          </div>

          {/* 角色主题 */}
          <div>
            <label className="block text-[11px] text-gray-400 mb-1 font-medium">
              角色主题 <span className="text-fire-500">*</span>
            </label>
            <input
              type="text"
              value={theme}
              onChange={e => setTheme(e.target.value)}
              placeholder="火焰、乌鸦 / 冰霜、机械 / 毒雾、藤蔓"
              className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-fire-500 transition-colors"
            />
          </div>

          {/* 角色定位 */}
          <div>
            <label className="block text-[11px] text-gray-400 mb-1 font-medium">
              角色定位 <span className="text-fire-500">*</span>
            </label>
            <select
              value={role}
              onChange={e => setRole(e.target.value)}
              className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-fire-500 transition-colors"
            >
              {roleOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>

          {/* 战斗风格 */}
          <div>
            <label className="block text-[11px] text-gray-400 mb-1 font-medium">
              战斗风格 <span className="text-fire-500">*</span>
            </label>
            <div className="flex flex-wrap gap-1">
              {COMBAT_STYLE_OPTIONS.map(style => (
                <button
                  key={style}
                  onClick={() => toggleCombatStyle(style)}
                  className={`px-2 py-1 rounded text-[10px] font-medium transition-all ${
                    combatStyles.includes(style)
                      ? 'bg-fire-600 text-white shadow-lg shadow-fire-600/20'
                      : 'bg-dark-800 text-gray-400 border border-dark-600 hover:border-fire-500'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          {/* 世界观 */}
          <div>
            <label className="block text-[11px] text-gray-400 mb-1 font-medium">
              世界观 <span className="text-fire-500">*</span>
            </label>
            <select
              value={worldview}
              onChange={e => setWorldview(e.target.value)}
              className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-fire-500 transition-colors"
            >
              {WORLDVIEW_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </div>

          {/* 高级设置折叠 */}
          <div>
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-1.5 text-[11px] text-gray-500 hover:text-gray-300 transition-colors w-full"
            >
              <span className={`transform transition-transform text-[9px] ${showAdvanced ? 'rotate-90' : ''}`}>▶</span>
              高级设置
              <span className="flex-1 border-t border-dark-600/50 ml-1" />
            </button>

            {showAdvanced && (
              <div className="mt-2 space-y-2.5 pl-3 border-l border-dark-600/50">
                <div className="grid grid-cols-2 gap-2">
                  <Field label="控制方式" small><select value={controlType} onChange={e => setControlType(e.target.value)} className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-fire-500 transition-colors">{CONTROL_TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}</select></Field>
                  <Field label="战斗视角" small><select value={combatView} onChange={e => setCombatView(e.target.value)} className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-fire-500 transition-colors">{COMBAT_VIEW_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}</select></Field>
                  <Field label="设计目标" small><select value={designGoal} onChange={e => setDesignGoal(e.target.value)} className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-fire-500 transition-colors">{DESIGN_GOAL_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}</select></Field>
                  <Field label="机制复杂度" small><select value={complexity} onChange={e => setComplexity(e.target.value)} className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-fire-500 transition-colors">{COMPLEXITY_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}</select></Field>
                  <Field label="阵营 / 归属" small><input value={faction} onChange={e => setFaction(e.target.value)} placeholder="王国军、深渊教团..." className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-fire-500 transition-colors" /></Field>
                  <Field label="体型 / 威胁" small><select value={sizeLevel} onChange={e => setSizeLevel(e.target.value)} className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-fire-500 transition-colors">{SIZE_LEVEL_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}</select></Field>
                  <Field label="资源系统" small><select value={resourceType} onChange={e => setResourceType(e.target.value)} className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-fire-500 transition-colors">{RESOURCE_TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}</select></Field>
                  <Field label="技能组织" small><select value={skillStyle} onChange={e => setSkillStyle(e.target.value)} className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-fire-500 transition-colors">{SKILL_STYLE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}</select></Field>
                </div>

                <div>
                  <label className="block text-[10px] text-gray-500 mb-1">美术风格</label>
                  <div className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-fire-400 font-medium">🎨 像素风</div>
                </div>

                {/* 生成强度 */}
                <div>
                  <label className="block text-[10px] text-gray-500 mb-1">生成强度</label>
                  <select
                    value={intensity}
                    onChange={e => setIntensity(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-fire-500 transition-colors"
                  >
                    {INTENSITY_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </div>

                {/* 输出类型 */}
                <div>
                  <label className="block text-[10px] text-gray-500 mb-1">输出类型</label>
                  <select
                    value={outputType}
                    onChange={e => setOutputType(e.target.value)}
                    className="w-full bg-dark-800 border border-dark-600 rounded px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-fire-500 transition-colors"
                  >
                    {OUTPUT_TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* 生成按钮 */}
          <div className="pt-1">
            <button
              onClick={handleGenerate}
              disabled={isBusy}
              className={`w-full py-2.5 rounded font-bold text-sm transition-all ${
                isBusy
                  ? 'bg-dark-600 text-gray-500 cursor-not-allowed'
                  : genMode === 'ai'
                    ? 'bg-gradient-to-r from-fire-600 to-blood-600 text-white hover:from-fire-500 hover:to-blood-500 shadow-lg shadow-fire-600/20 active:scale-[0.98]'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-500 hover:to-purple-500 shadow-lg shadow-blue-600/20 active:scale-[0.98]'
              }`}
            >
              {(isAIGenerating || isMockGenerating) ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin">⚙</span> 生成中...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  {genMode === 'ai' ? '⚡ 调用 AI 生成' : '🎲 本地 Mock 生成'}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children, small = false }: { label: string; children: ReactNode; small?: boolean }) {
  return (
    <div>
      <label className={`block ${small ? 'text-[10px] text-gray-500' : 'text-[11px] text-gray-400'} mb-1 font-medium`}>{label}</label>
      {children}
    </div>
  )
}
