import { useEffect, useState, useMemo, useRef } from 'react'
import { exportPromptTxt } from '../utils/exporters'
import { getMissingPromptSections, repairPromptWithTemplate } from '../utils/promptRepair'
import { HeroInfo, SkillInfo, HeroFormInput } from '../types'

interface Props {
  prompt: string
  heroName: string
  hero: HeroInfo
  skills: SkillInfo[]
  formInput: HeroFormInput
  onPromptChange?: (value: string) => void
  onRegenerate?: () => void
  isRegenerating?: boolean
  originalPrompt?: string
}

const TOC_ITEMS = [
  '核心目标', '画面比例与构图', '顶部主视觉', '标题区域', '图标导航区',
  '下方特效展示区总要求', '技能模块 1', '技能模块 2', '技能模块 3', '技能模块 4', '技能模块 5',
  '视觉风格', '细节要求', '画面质量', '避免内容',
]

export default function PromptPanel({ prompt, heroName, hero, skills, formInput, onPromptChange, onRegenerate, isRegenerating, originalPrompt }: Props) {
  const [currentValue, setCurrentValue] = useState(prompt)
  const [copied, setCopied] = useState(false)
  const [copiedNeg, setCopiedNeg] = useState(false)
  const [copiedStructure, setCopiedStructure] = useState(false)
  const [highlightIdx, setHighlightIdx] = useState<number | null>(null)
  const [repairMsg, setRepairMsg] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setCurrentValue(prompt)
  }, [prompt])

  const isEdited = originalPrompt ? currentValue !== originalPrompt : false
  const missingSections = useMemo(() => getMissingPromptSections(currentValue), [currentValue])

  const handleChange = (val: string) => {
    setCurrentValue(val)
    onPromptChange?.(val)
  }

  const handleRestore = () => {
    if (!confirm('恢复原始提示词将丢失当前编辑，是否继续？')) return
    setCurrentValue(prompt)
    onPromptChange?.(prompt)
  }

  const handleRepair = () => {
    const repaired = repairPromptWithTemplate(currentValue, hero, skills, formInput)
    const addedCount = getMissingPromptSections(currentValue).length - getMissingPromptSections(repaired).length
    setCurrentValue(repaired)
    onPromptChange?.(repaired)
    setRepairMsg(`已补齐 ${addedCount} 个模块`)
    setTimeout(() => setRepairMsg(null), 3000)
  }

  const handleCopyNeg = async () => {
    const avoidMatch = currentValue.match(/【避免内容】([\s\S]*?)(?=【|$)/)
    const negText = avoidMatch ? avoidMatch[1].trim() : '避免写实风格或3D渲染效果，避免模糊的渐变和光影，避免现代UI设计元素，避免过于复杂的构图'
    await navigator.clipboard.writeText(negText)
    setCopiedNeg(true)
    setTimeout(() => setCopiedNeg(false), 2000)
  }

  const handleCopyStructure = async () => {
    const structure = TOC_ITEMS.map(t => `【${t}】`).join('\n')
    await navigator.clipboard.writeText(structure)
    setCopiedStructure(true)
    setTimeout(() => setCopiedStructure(false), 2000)
  }

  const tocButtons = useMemo(() => {
    return TOC_ITEMS.map((item, idx) => {
      const marker = `【${item}】`
      const exists = currentValue.includes(marker)
      return { item, marker, exists, idx }
    })
  }, [currentValue])

  const scrollToSection = (marker: string, idx: number) => {
    setHighlightIdx(idx)
    setTimeout(() => setHighlightIdx(null), 2000)
    if (!textareaRef.current) return
    const pos = currentValue.indexOf(marker)
    if (pos === -1) return
    const lines = currentValue.substring(0, pos).split('\n')
    textareaRef.current.scrollTop = lines.length * 20 - textareaRef.current.clientHeight / 2
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(currentValue)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-2.5">
      {/* Missing modules warning */}
      {missingSections.length > 0 && (
        <div className="bg-yellow-900/20 border border-yellow-700/40 rounded px-3 py-1.5 text-[11px] text-yellow-300 flex items-center gap-2">
          <span>⚠ 缺少 {missingSections.length} 个模块</span>
          <button
            onClick={handleRepair}
            className="ml-auto px-2 py-0.5 rounded bg-yellow-600/20 border border-yellow-600/30 text-yellow-300 hover:bg-yellow-600/30 text-[10px] transition-colors"
          >
            模板补齐
          </button>
        </div>
      )}

      {/* Repair message */}
      {repairMsg && (
        <div className="bg-green-900/20 border border-green-700/40 rounded px-3 py-1.5 text-[11px] text-green-300">
          ✓ {repairMsg}
        </div>
      )}

      {/* TOC */}
      <div className="bg-dark-700 rounded-lg border border-dark-600 p-2 max-h-24 overflow-y-auto scrollbar-thin">
        <div className="flex flex-wrap gap-1">
          {tocButtons.map(({ item, marker, exists, idx }) => (
            <button
              key={item}
              onClick={() => scrollToSection(marker, idx)}
              className={`px-1.5 py-0.5 rounded text-[9px] transition-all border ${
                highlightIdx === idx
                  ? 'bg-fire-600 text-white border-fire-500'
                  : exists
                    ? 'bg-dark-800 text-gray-400 border-dark-600 hover:text-fire-400 hover:border-fire-500'
                    : 'bg-dark-800/50 text-gray-600 border-dark-600/50 line-through'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={handleCopy}
            className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
              copied ? 'bg-green-600 text-white' : 'bg-fire-600 text-white hover:bg-fire-500'
            }`}
          >
            {copied ? '✓ 已复制' : '📋 复制'}
          </button>
          <button
            onClick={() => exportPromptTxt(heroName, currentValue)}
            className="px-2.5 py-1 rounded text-[11px] border border-dark-600 text-gray-400 hover:border-fire-500 hover:text-fire-400 transition-all"
          >
            💾 下载
          </button>
          <button
            onClick={handleRestore}
            className="px-2.5 py-1 rounded text-[11px] border border-dark-600 text-gray-400 hover:border-fire-500 hover:text-fire-400 transition-all"
          >
            ↺ 恢复
          </button>

          {/* Regenerate prompt */}
          {onRegenerate && (
            <button
              onClick={onRegenerate}
              disabled={isRegenerating}
              className="px-2.5 py-1 rounded text-[11px] border border-purple-600/50 text-purple-400 hover:bg-purple-600/20 transition-all disabled:opacity-40"
            >
              {isRegenerating ? '⏳ 重新生成中...' : '🔄 重新生成提示词'}
            </button>
          )}

          {/* Copy negative prompt */}
          <button
            onClick={handleCopyNeg}
            className={`px-2.5 py-1 rounded text-[11px] border transition-all ${
              copiedNeg ? 'bg-green-600 text-white border-green-600' : 'border-dark-600 text-gray-400 hover:border-fire-500 hover:text-fire-400'
            }`}
          >
            {copiedNeg ? '✓ 已复制' : '🚫 复制负向提示'}
          </button>

          {/* Copy structure */}
          <button
            onClick={handleCopyStructure}
            className={`px-2.5 py-1 rounded text-[11px] border transition-all ${
              copiedStructure ? 'bg-green-600 text-white border-green-600' : 'border-dark-600 text-gray-400 hover:border-fire-500 hover:text-fire-400'
            }`}
          >
            {copiedStructure ? '✓ 已复制' : '🏗 复制结构'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {isEdited && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-orange-600/20 text-orange-400 border border-orange-600/30">
              已手动编辑
            </span>
          )}
          <span className="text-[10px] text-gray-600">{currentValue.length} 字符</span>
        </div>
      </div>

      {/* Textarea */}
      <textarea
        ref={textareaRef}
        value={currentValue}
        onChange={e => handleChange(e.target.value)}
        className="w-full h-[clamp(280px,52vh,520px)] bg-dark-800 rounded-lg p-3 border border-dark-600 text-xs text-gray-300 leading-relaxed font-mono resize-y focus:outline-none focus:border-fire-500 transition-colors scrollbar-thin"
        spellCheck={false}
      />
    </div>
  )
}
