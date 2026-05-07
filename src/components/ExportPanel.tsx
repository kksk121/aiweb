import { ExportPayload, HeroInfo, SkillInfo, HeroFormInput, QualityScore, UnitProfile } from '../types'
import { exportMarkdown, exportJSON, exportPromptTxt } from '../utils/exporters'
import MarkdownPreview from './MarkdownPreview'

interface Props {
  payload: ExportPayload | null
  hero: HeroInfo | null
  skills: SkillInfo[]
  imagePrompt: string
  formInput: HeroFormInput | null
  unitProfile?: UnitProfile
  qualityScore: QualityScore
  mode: string
}

export default function ExportPanel({ payload, hero, skills, imagePrompt, formInput, unitProfile, qualityScore, mode }: Props) {
  if (!payload || !hero || !formInput) {
    return (
      <div className="bg-dark-700 rounded-lg pixel-border p-5 text-center">
        <div className="text-3xl mb-2 opacity-30">📦</div>
        <p className="text-gray-500 text-xs">请先生成英雄方案后再导出</p>
      </div>
    )
  }

  const packagePayload: ExportPayload = {
    ...payload,
    qualityScore,
    appVersion: 'demo-v1',
  }

  return (
    <div className="space-y-3">
      {/* Export buttons */}
      <div className="bg-dark-700 rounded-lg pixel-border p-3.5">
        <h3 className="pixel-text text-fire-400 mb-2.5 text-xs">📦 导出方案</h3>
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => exportMarkdown(payload)}
            className="flex-1 min-w-[100px] flex items-center justify-center gap-1.5 px-2.5 py-2 rounded bg-dark-800 border border-dark-600 hover:border-fire-500 transition-all group"
          >
            <span className="text-sm group-hover:scale-110 transition-transform">📄</span>
            <span className="text-[11px] font-medium text-gray-300 group-hover:text-fire-400">Markdown</span>
          </button>
          <button
            onClick={() => exportJSON(packagePayload)}
            className="flex-1 min-w-[100px] flex items-center justify-center gap-1.5 px-2.5 py-2 rounded bg-dark-800 border border-dark-600 hover:border-fire-500 transition-all group"
          >
            <span className="text-sm group-hover:scale-110 transition-transform">💾</span>
            <span className="text-[11px] font-medium text-gray-300 group-hover:text-fire-400">完整 JSON</span>
          </button>
          <button
            onClick={() => exportPromptTxt(payload.hero.name, payload.imagePrompt)}
            className="flex-1 min-w-[100px] flex items-center justify-center gap-1.5 px-2.5 py-2 rounded bg-dark-800 border border-dark-600 hover:border-fire-500 transition-all group"
          >
            <span className="text-sm group-hover:scale-110 transition-transform">📝</span>
            <span className="text-[11px] font-medium text-gray-300 group-hover:text-fire-400">提示词 TXT</span>
          </button>
        </div>
      </div>

      {/* Markdown preview */}
      <div>
        <h3 className="pixel-text text-fire-400 mb-2 text-xs">📋 策划文档预览</h3>
        <MarkdownPreview
          hero={hero}
          skills={skills}
          imagePrompt={imagePrompt}
          formInput={formInput}
          qualityScore={qualityScore}
          mode={mode}
          unitProfile={unitProfile}
        />
      </div>
    </div>
  )
}
