import { QualityScore, HeroInfo, SkillInfo, HeroFormInput } from '../types'
import { generateQualitySuggestions } from '../utils/quality'

interface Props {
  score: QualityScore
  hero: HeroInfo
  skills: SkillInfo[]
  imagePrompt: string
  formInput: HeroFormInput
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  const color = value >= 80 ? 'bg-green-500' : value >= 50 ? 'bg-fire-500' : 'bg-red-500'
  return (
    <div className="space-y-0.5">
      <div className="flex justify-between text-[11px]">
        <span className="text-gray-400">{label}</span>
        <span className={`font-medium ${value >= 80 ? 'text-green-400' : value >= 50 ? 'text-fire-400' : 'text-red-400'}`}>
          {value}
        </span>
      </div>
      <div className="h-1.5 bg-dark-800 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

export default function QualityPanel({ score, hero, skills, imagePrompt, formInput }: Props) {
  const { details } = score
  const totalScore = Math.round((score.skillComplete + score.visualComplete + score.valuesComplete + score.promptComplete) / 4)
  const qualitySuggestions = generateQualitySuggestions(hero, skills, imagePrompt, formInput)

  return (
    <div className="bg-dark-700 rounded-lg pixel-border p-3.5">
      <h3 className="pixel-text text-gold-400 mb-3 text-xs flex items-center gap-2">
        ★ 方案质量检查
        <span className={`ml-auto text-[10px] px-2 py-0.5 rounded ${
          totalScore >= 80 ? 'bg-green-600/20 text-green-400' :
          totalScore >= 50 ? 'bg-fire-600/20 text-fire-400' :
          'bg-red-600/20 text-red-400'
        }`}>
          综合 {totalScore}
        </span>
      </h3>

      <div className="space-y-2">
        <ScoreBar label="技能完整度" value={score.skillComplete} />
        <ScoreBar label="视觉描述完整度" value={score.visualComplete} />
        <ScoreBar label="数值完整度" value={score.valuesComplete} />
        <ScoreBar label="提示词完整度" value={score.promptComplete} />
      </div>

      {/* Module detection */}
      {details && (
        <div className="mt-3 pt-2.5 border-t border-dark-600 space-y-2 text-[11px]">
          <div>
            <span className="text-gray-500 block mb-1">提示词模块 ({details.detectedModules.length}/15)</span>
            <div className="flex flex-wrap gap-0.5">
              {details.detectedModules.map(m => (
                <span key={m} className="px-1 py-0.5 rounded bg-green-600/15 text-green-400 text-[9px]">
                  ✓ {m}
                </span>
              ))}
              {details.missingModules.map(m => (
                <span key={m} className="px-1 py-0.5 rounded bg-red-600/15 text-red-400 text-[9px]">
                  ✕ {m}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-gray-500">字数:</span>
            <span className={`font-medium ${details.charCount >= 1800 ? 'text-green-400' : details.charCount >= 1200 ? 'text-fire-400' : 'text-red-400'}`}>
              {details.charCount}
            </span>
            <span className="text-gray-600">/ 1800</span>
          </div>

          {/* Quality suggestions */}
          <div className="pt-2 border-t border-dark-600/50">
            <span className="text-gray-500 block mb-1.5">方案改进建议</span>
            <ul className="space-y-0.5">
              {qualitySuggestions.map((s, i) => (
                <li key={i} className={`text-[10px] flex items-start gap-1 ${
                  s.type === 'pass' ? 'text-green-400' : s.type === 'warn' ? 'text-orange-400' : 'text-red-400'
                }`}>
                  <span className="flex-shrink-0">{s.type === 'pass' ? '✓' : s.type === 'warn' ? '⚠' : '✕'}</span>
                  {s.text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
