import { useState, useEffect, useCallback } from 'react'
import HeroForm from './components/HeroForm'
import HeroResult from './components/HeroResult'
import StatusBar from './components/StatusBar'
import { HeroFormInput, GenerationResult, GenerationMode, HistoryItem, QualityScore } from './types'
import { generateHero } from './data/generator'
import { DEMO_CASES } from './data/demoCases'
import { loadHistory, saveHistoryItem, deleteHistoryItem, clearHistory } from './utils/history'
import { calculateQuality } from './utils/quality'
import { useTheme } from './hooks/useTheme'
import { normalizeFormInput } from './utils/formDefaults'
import { normalizeUnitProfile } from './utils/unitProfile'

export default function App() {
  const [result, setResult] = useState<GenerationResult | null>(null)
  const [mode, setMode] = useState<GenerationMode | null>(null)
  const [formInput, setFormInput] = useState<HeroFormInput | null>(null)
  const [isAIGenerating, setIsAIGenerating] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [apiStatus, setApiStatus] = useState<'untested' | 'ok' | 'fail'>('untested')
  const [isCheckingAPI, setIsCheckingAPI] = useState(false)
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([])
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null)
  const [isRegeneratingPrompt, setIsRegeneratingPrompt] = useState(false)
  const [originalPrompt, setOriginalPrompt] = useState<string | undefined>(undefined)
  const [activeTab, setActiveTab] = useState('overview')
  const { theme, toggleTheme } = useTheme()

  useEffect(() => {
    setHistoryItems(loadHistory())
  }, [])

  const qualityScore: QualityScore = result
    ? calculateQuality(result.skills, result.imagePrompt, formInput)
    : { skillComplete: 0, visualComplete: 0, valuesComplete: 0, promptComplete: 0, details: { detectedModules: [], missingModules: [], charCount: 0, suggestions: [] } }

  const handleMockGenerate = useCallback((input: HeroFormInput) => {
    const normalizedInput = normalizeFormInput(input)
    setAiError(null)
    const generated = generateHero(normalizedInput)
    const normalizedResult = { ...generated, unitProfile: normalizeUnitProfile(generated.unitProfile, normalizedInput, generated.hero, generated.skills) }
    setResult(normalizedResult)
    setMode('mock')
    setFormInput(normalizedInput)
    setImagePreviewUrl(null)
    setOriginalPrompt(generated.imagePrompt)

    const item: HistoryItem = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      generatedAt: Date.now(),
      mode: 'mock',
      formInput: normalizedInput,
      hero: normalizedResult.hero,
      skills: normalizedResult.skills,
      imagePrompt: normalizedResult.imagePrompt,
      unitProfile: normalizedResult.unitProfile,
    }
    setHistoryItems(saveHistoryItem(item))
  }, [])

  const handleAIGenerate = useCallback(async (input: HeroFormInput) => {
    const normalizedInput = normalizeFormInput(input)
    setAiError(null)
    setIsAIGenerating(true)

    try {
      const res = await fetch('/api/generate-hero', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(normalizedInput),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: `HTTP ${res.status}` }))
        throw new Error(data.error || `请求失败 (${res.status})`)
      }

      const data: GenerationResult = await res.json()
      const normalizedResult = { ...data, unitProfile: normalizeUnitProfile(data.unitProfile, normalizedInput, data.hero, data.skills) }
      setResult(normalizedResult)
      setMode('ai')
      setFormInput(normalizedInput)
      setImagePreviewUrl(null)
      setOriginalPrompt(data.imagePrompt)

      const item: HistoryItem = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        generatedAt: Date.now(),
        mode: 'ai',
        formInput: normalizedInput,
        hero: normalizedResult.hero,
        skills: normalizedResult.skills,
        imagePrompt: normalizedResult.imagePrompt,
        unitProfile: normalizedResult.unitProfile,
      }
      setHistoryItems(saveHistoryItem(item))
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setAiError(msg)
    } finally {
      setIsAIGenerating(false)
    }
  }, [])

  const handleRegeneratePrompt = useCallback(async () => {
    if (!formInput || !result) return
    setIsRegeneratingPrompt(true)
    setAiError(null)

    try {
      const res = await fetch('/api/regenerate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formInput,
          hero: result.hero,
          skills: result.skills,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: `HTTP ${res.status}` }))
        throw new Error(data.error || `请求失败 (${res.status})`)
      }

      const data = await res.json()
      setResult(prev => prev ? { ...prev, imagePrompt: data.imagePrompt } : prev)
      setOriginalPrompt(data.imagePrompt)
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setAiError(`重新生成提示词失败: ${msg}`)
    } finally {
      setIsRegeneratingPrompt(false)
    }
  }, [formInput, result])

  const handleCheckAPI = useCallback(async () => {
    setIsCheckingAPI(true)
    try {
      const res = await fetch('/api/health')
      const data = await res.json()
      setApiStatus(data.ok ? 'ok' : 'fail')
    } catch {
      setApiStatus('fail')
    } finally {
      setIsCheckingAPI(false)
    }
  }, [])

  const handleHistoryLoad = useCallback((item: HistoryItem) => {
    const normalizedInput = normalizeFormInput(item.formInput)
    setResult({
      hero: item.hero,
      skills: item.skills,
      imagePrompt: item.imagePrompt,
      unitProfile: normalizeUnitProfile(item.unitProfile, normalizedInput, item.hero, item.skills),
    })
    setMode(item.mode)
    setFormInput(normalizedInput)
    setImagePreviewUrl(item.imagePreviewUrl || null)
    setOriginalPrompt(item.imagePrompt)
    setAiError(null)
    setActiveTab('overview')
  }, [])

  const handleHistoryDelete = useCallback((id: string) => {
    setHistoryItems(deleteHistoryItem(id))
  }, [])

  const handleHistoryClear = useCallback(() => {
    clearHistory()
    setHistoryItems([])
  }, [])

  const handleLoadDemo = useCallback((demo: typeof DEMO_CASES[0]) => {
    const normalizedInput = normalizeFormInput(demo.formInput)
    const normalizedProfile = normalizeUnitProfile(demo.unitProfile, normalizedInput, demo.hero, demo.skills)
    setResult({ hero: demo.hero, skills: demo.skills, imagePrompt: demo.imagePrompt, unitProfile: normalizedProfile })
    setMode('demo')
    setFormInput(normalizedInput)
    setImagePreviewUrl(null)
    setOriginalPrompt(demo.imagePrompt)
    setAiError(null)
    setActiveTab('overview')

    const item: HistoryItem = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      generatedAt: Date.now(),
      mode: 'demo',
      formInput: normalizedInput,
      hero: demo.hero,
      skills: demo.skills,
      imagePrompt: demo.imagePrompt,
      unitProfile: normalizedProfile,
    }
    setHistoryItems(saveHistoryItem(item))
  }, [])

  const handleQuickDemo = useCallback(() => {
    handleLoadDemo(DEMO_CASES[0])
  }, [handleLoadDemo])

  const handleClearCurrent = useCallback(() => {
    if (!result) return
    if (!confirm('确定清空当前生成结果吗？表单输入和历史记录不会删除。')) return
    setResult(null)
    setMode(null)
    setImagePreviewUrl(null)
    setOriginalPrompt(undefined)
    setAiError(null)
    setActiveTab('overview')
  }, [result])

  const handleResultChange = useCallback((newResult: GenerationResult) => {
    setResult(newResult)
  }, [])

  const lastGenerated = result
    ? new Date().toLocaleString('zh-CN')
    : null

  return (
    <div className="min-h-screen app-shell flex flex-col">
      <header className="app-header border-b backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-[1440px] mx-auto px-4 py-2">
          <h1 className="pixel-text text-fire-400 text-center text-[11px]">
            ⚔ 像素风 AI 英雄工坊
          </h1>
        </div>
        <StatusBar
          mode={mode}
          apiStatus={apiStatus}
          heroName={result?.hero.name || null}
          lastGenerated={lastGenerated}
          onCheckAPI={handleCheckAPI}
          isChecking={isCheckingAPI}
          theme={theme}
          onToggleTheme={toggleTheme}
          onQuickDemo={handleQuickDemo}
          onClearCurrent={handleClearCurrent}
          hasResult={Boolean(result)}
        />
      </header>

      <main className="max-w-[1440px] mx-auto px-4 py-3 flex-1">
        <div className="flex flex-col lg:flex-row gap-3">
          <HeroForm
            onMockGenerate={handleMockGenerate}
            onAIGenerate={handleAIGenerate}
            isAIGenerating={isAIGenerating}
            aiError={aiError}
            initialInput={formInput}
            initialMode={mode}
          />

          <HeroResult
            result={result}
            mode={mode}
            formInput={formInput}
            onResultChange={handleResultChange}
            onFormInputChange={setFormInput}
            historyItems={historyItems}
            historyLoad={handleHistoryLoad}
            historyDelete={handleHistoryDelete}
            historyClear={handleHistoryClear}
            qualityScore={qualityScore}
            imagePreviewUrl={imagePreviewUrl}
            onImageChange={setImagePreviewUrl}
            aiError={aiError}
            onCheckAPI={handleCheckAPI}
            onMockGenerate={handleMockGenerate}
            onLoadDemo={handleLoadDemo}
            onRegeneratePrompt={handleRegeneratePrompt}
            isRegeneratingPrompt={isRegeneratingPrompt}
            originalPrompt={originalPrompt}
            activeTab={activeTab}
            onActiveTabChange={setActiveTab}
          />
        </div>
      </main>

      <footer className="app-footer border-t py-2">
        <div className="max-w-[1440px] mx-auto px-4 text-center text-[10px] text-gray-600">
          像素风 AI 英雄工坊 Demo - 本地 Mock + AI 大模型双模式生成
        </div>
      </footer>
    </div>
  )
}
