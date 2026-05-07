import { useState } from 'react'
import { GenerationResult, GenerationMode, HistoryItem, QualityScore, HeroFormInput, HeroInfo, SkillInfo } from '../types'
import SkillCard from './SkillCard'
import PromptPanel from './PromptPanel'
import TabView, { Tab } from './TabView'
import QualityPanel from './QualityPanel'
import ExportPanel from './ExportPanel'
import HistoryPanel from './HistoryPanel'
import ImagePreviewPanel from './ImagePreviewPanel'
import ErrorRecoveryPanel from './ErrorRecoveryPanel'
import UnitProfilePanel from './UnitProfilePanel'
import { DEMO_CASES } from '../data/demoCases'
import { buildHeroSummary } from '../utils/summary'
import { getUnitLabels } from '../utils/formDefaults'
import { normalizeUnitProfile } from '../utils/unitProfile'

interface Props {
  result: GenerationResult | null
  mode: GenerationMode | null
  formInput: HeroFormInput | null
  onResultChange: (result: GenerationResult) => void
  onFormInputChange: (input: HeroFormInput) => void
  historyItems: HistoryItem[]
  historyLoad: (item: HistoryItem) => void
  historyDelete: (id: string) => void
  historyClear: () => void
  qualityScore: QualityScore
  imagePreviewUrl: string | null
  onImageChange: (url: string | null) => void
  aiError: string | null
  onCheckAPI: () => void
  onMockGenerate: (input: HeroFormInput) => void
  onLoadDemo: (demo: typeof DEMO_CASES[0]) => void
  onRegeneratePrompt: () => void
  isRegeneratingPrompt: boolean
  originalPrompt?: string
  activeTab?: string
  onActiveTabChange?: (key: string) => void
}

const TABS: Tab[] = [
  { key: 'overview', label: '★ 英雄概览' },
  { key: 'skills', label: '⚔ 技能设计' },
  { key: 'prompt', label: '📄 生图提示词' },
  { key: 'image', label: '🖼 参考图预览' },
  { key: 'export', label: '📦 导出与历史' },
]

const WORKFLOW_STEPS = [
  { icon: '1', label: '填写英雄主题和定位', desc: '输入关键词选择风格' },
  { icon: '2', label: '选择生成模式', desc: 'AI 智能生成或本地 Mock' },
  { icon: '3', label: '查看英雄方案', desc: '概览、技能、提示词' },
  { icon: '4', label: '编辑生图提示词', desc: '可直接修改优化' },
  { icon: '5', label: '导出或预览', desc: '下载文件或粘贴参考图' },
]

export default function HeroResult({
  result, mode, formInput, onResultChange, onFormInputChange,
  historyItems, historyLoad, historyDelete, historyClear,
  qualityScore, imagePreviewUrl, onImageChange,
  aiError, onCheckAPI, onMockGenerate, onLoadDemo,
  onRegeneratePrompt, isRegeneratingPrompt, originalPrompt,
  activeTab: controlledActiveTab, onActiveTabChange,
}: Props) {
  const [internalActiveTab, setInternalActiveTab] = useState('overview')
  const [editMode, setEditMode] = useState(false)
  const [summaryCopied, setSummaryCopied] = useState(false)
  const activeTab = controlledActiveTab ?? internalActiveTab

  const setActiveTab = (key: string) => {
    if (onActiveTabChange) onActiveTabChange(key)
    else setInternalActiveTab(key)
  }

  // Error state
  if (aiError && !result) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px] px-4">
        <div className="max-w-md w-full">
          <ErrorRecoveryPanel
            error={aiError}
            onAction={(action) => {
              if (action === 'checkApi') onCheckAPI()
              else if (action === 'mock' && formInput) onMockGenerate(formInput)
              else if (action === 'demo') onLoadDemo(DEMO_CASES[0])
            }}
          />
        </div>
      </div>
    )
  }

  // Empty state
  if (!result) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <div className="text-center slide-in max-w-md mx-auto px-4">
          <div className="text-5xl mb-4 opacity-30">⚔</div>
          <p className="pixel-text text-gray-500 text-xs mb-5">开始你的英雄设计之旅</p>
          <div className="grid grid-cols-1 gap-1.5 text-left">
            {WORKFLOW_STEPS.map((step, i) => (
              <div key={i} className="flex items-center gap-2.5 bg-dark-700/50 rounded-lg px-3 py-2 border border-dark-600/50">
                <div className="w-6 h-6 rounded bg-fire-600/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-fire-400 text-[10px] font-bold">{step.icon}</span>
                </div>
                <div>
                  <span className="text-xs text-gray-300 font-medium">{step.label}</span>
                  <span className="text-[10px] text-gray-600 ml-1.5">{step.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const { hero, skills, imagePrompt } = result
  const unitLabels = getUnitLabels(formInput?.entityType)
  const unitProfile = normalizeUnitProfile(result.unitProfile, formInput, hero, skills)

  const handlePromptChange = (newPrompt: string) => {
    onResultChange({ ...result, imagePrompt: newPrompt })
  }

  const handleHeroChange = (field: keyof HeroInfo, value: string) => {
    onResultChange({
      ...result,
      hero: { ...result.hero, [field]: value },
    })
  }

  const handleSkillChange = (idx: number, field: keyof SkillInfo, value: string) => {
    const newSkills = [...result.skills]
    newSkills[idx] = { ...newSkills[idx], [field]: value }
    onResultChange({ ...result, skills: newSkills })
  }

  const handleCopySummary = async () => {
    await navigator.clipboard.writeText(buildHeroSummary({ hero, skills, imagePrompt, formInput }))
    setSummaryCopied(true)
    setTimeout(() => setSummaryCopied(false), 2000)
  }

  return (
    <div className="flex-1 slide-in min-w-0">
      <TabView tabs={TABS} activeKey={activeTab} onChange={setActiveTab}>
        {/* Hero overview */}
        <div className="space-y-3">
          {/* Edit mode toggle */}
          <div className="flex justify-end gap-2 flex-wrap">
            <button
              onClick={handleCopySummary}
              className={`px-2.5 py-1 rounded text-[10px] border transition-all ${
                summaryCopied
                  ? 'bg-green-600 text-white border-green-600'
                  : 'border-dark-600 text-gray-500 hover:border-fire-500 hover:text-fire-400'
              }`}
            >
              {summaryCopied ? '✓ 已复制摘要' : '📋 复制方案摘要'}
            </button>
            <button
              onClick={() => setEditMode(!editMode)}
              className={`px-2.5 py-1 rounded text-[10px] border transition-all ${
                editMode
                  ? 'bg-fire-600 text-white border-fire-500'
                  : 'border-dark-600 text-gray-500 hover:border-fire-500 hover:text-fire-400'
              }`}
            >
              {editMode ? '✓ 编辑模式' : '✏ 编辑模式'}
            </button>
          </div>

          <div className="bg-dark-700 rounded-lg pixel-border-gold p-3.5">
            <h2 className="pixel-text text-gold-400 mb-2 text-xs">★ {unitLabels.base}</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5">
              <InfoField label={unitLabels.name} value={hero.name} highlight editMode={editMode} onChange={v => handleHeroChange('name', v)} />
              <InfoField label={unitLabels.title} value={hero.title} highlight editMode={editMode} onChange={v => handleHeroChange('title', v)} />
              <InfoField label={unitLabels.role} value={hero.role} editMode={editMode} onChange={v => handleHeroChange('role', v)} />
              <InfoField label="世界观" value={hero.worldview} editMode={editMode} onChange={v => handleHeroChange('worldview', v)} />
              <InfoField label="核心机制" value={hero.coreMechanic} span editMode={editMode} onChange={v => handleHeroChange('coreMechanic', v)} />
              <InfoField label="外观描述" value={hero.appearance} span editMode={editMode} onChange={v => handleHeroChange('appearance', v)} />
            </div>
          </div>
          <UnitProfilePanel profile={unitProfile} />
          <QualityPanel score={qualityScore} hero={hero} skills={skills} imagePrompt={imagePrompt} formInput={formInput!} />
        </div>

        {/* Skills */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="pixel-text text-fire-400 text-xs">⚔ {unitLabels.skills}</h2>
            <button
              onClick={() => setEditMode(!editMode)}
              className={`px-2.5 py-1 rounded text-[10px] border transition-all ${
                editMode
                  ? 'bg-fire-600 text-white border-fire-500'
                  : 'border-dark-600 text-gray-500 hover:border-fire-500 hover:text-fire-400'
              }`}
            >
              {editMode ? '✓ 编辑模式' : '✏ 编辑模式'}
            </button>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-2">
            {skills.map((skill, idx) => (
              <div key={idx} className={skill.type === '终极技能' ? 'xl:col-span-2' : ''}>
                <SkillCard
                  skill={skill}
                  index={idx}
                  defaultExpanded={skill.type === '终极技能'}
                  editMode={editMode}
                  onSkillChange={(field, value) => handleSkillChange(idx, field, value)}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Prompt */}
        <div>
          <h2 className="pixel-text text-fire-400 mb-2 text-xs">📄 生图提示词工作区</h2>
          <PromptPanel
            prompt={imagePrompt}
            heroName={hero.name}
            hero={hero}
            skills={skills}
            formInput={formInput!}
            onPromptChange={handlePromptChange}
            onRegenerate={onRegeneratePrompt}
            isRegenerating={isRegeneratingPrompt}
            originalPrompt={originalPrompt}
          />
        </div>

        {/* Image preview */}
        <div>
          <h2 className="pixel-text text-fire-400 mb-2 text-xs">🖼 像素风大招参考图预览</h2>
          <ImagePreviewPanel
            imagePreviewUrl={imagePreviewUrl}
            onImageChange={onImageChange}
            heroName={hero.name}
            imagePrompt={imagePrompt}
          />
        </div>

        {/* Export & history */}
        <div className="space-y-4">
          <ExportPanel
            payload={formInput ? { formInput, hero, skills, imagePrompt, unitProfile, generatedAt: Date.now(), mode: mode || 'mock' } : null}
            hero={hero}
            skills={skills}
            imagePrompt={imagePrompt}
            formInput={formInput}
            unitProfile={unitProfile}
            qualityScore={qualityScore}
            mode={mode || 'mock'}
          />
          <HistoryPanel
            items={historyItems}
            onLoad={historyLoad}
            onDelete={historyDelete}
            onClear={historyClear}
            onLoadDemo={onLoadDemo}
          />
        </div>
      </TabView>
    </div>
  )
}

function InfoField({ label, value, highlight = false, span = false, editMode = false, onChange }: {
  label: string; value: string; highlight?: boolean; span?: boolean; editMode?: boolean; onChange?: (v: string) => void
}) {
  return (
    <div className={`${span ? 'col-span-2' : ''} bg-dark-800 rounded px-2 py-1.5`}>
      <span className="text-[9px] text-gray-500 block mb-0.5">{label}</span>
      {editMode && onChange ? (
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          rows={span ? 2 : 1}
          className={`w-full bg-transparent text-xs resize-none focus:outline-none ${
            highlight ? 'text-gold-400 font-bold' : 'text-gray-200'
          }`}
        />
      ) : (
        <span className={`text-xs ${highlight ? 'text-gold-400 font-bold' : 'text-gray-200'}`}>{value}</span>
      )}
    </div>
  )
}
