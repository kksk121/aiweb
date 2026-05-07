import { HeroInfo, SkillInfo, HeroFormInput, QualityScore, UnitProfile } from '../types'
import { getUnitLabels, normalizeFormInput } from '../utils/formDefaults'

interface Props {
  hero: HeroInfo
  skills: SkillInfo[]
  imagePrompt: string
  formInput: HeroFormInput
  qualityScore: QualityScore
  mode: string
  unitProfile?: UnitProfile
}

export default function MarkdownPreview({ hero, skills, imagePrompt, formInput, qualityScore, mode, unitProfile }: Props) {
  const input = normalizeFormInput(formInput)
  const labels = getUnitLabels(input.entityType)
  const totalScore = Math.round(
    (qualityScore.skillComplete + qualityScore.visualComplete + qualityScore.valuesComplete + qualityScore.promptComplete) / 4
  )

  return (
    <div className="bg-dark-800 rounded-lg border border-dark-600 max-h-[500px] overflow-y-auto scrollbar-thin p-4 space-y-4 text-sm">
      {/* 标题 */}
      <div>
        <h1 className="text-lg font-bold text-gold-400 mb-1">
          {hero.name} · {hero.title}
        </h1>
        <p className="text-[11px] text-gray-500">
          {labels.doc} | 生成模式: {mode === 'ai' ? 'AI' : mode === 'demo' ? 'Demo' : 'Mock'} | 质量评分: {totalScore}
        </p>
      </div>

      {/* 基础信息 */}
      <section>
        <h2 className="text-sm font-bold text-fire-400 border-b border-dark-600 pb-1 mb-2">基础信息</h2>
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          <div><span className="text-gray-500">{labels.name}:</span> <span className="text-gray-200">{hero.name}</span></div>
          <div><span className="text-gray-500">{labels.title}:</span> <span className="text-gray-200">{hero.title}</span></div>
          <div><span className="text-gray-500">{labels.role}:</span> <span className="text-gray-200">{hero.role}</span></div>
          <div><span className="text-gray-500">世界观:</span> <span className="text-gray-200">{hero.worldview}</span></div>
          <div className="col-span-2"><span className="text-gray-500">核心机制:</span> <span className="text-gray-200">{hero.coreMechanic}</span></div>
          <div className="col-span-2"><span className="text-gray-500">外观描述:</span> <span className="text-gray-200">{hero.appearance}</span></div>
        </div>
      </section>

      {/* 设计参数 */}
      <section>
        <h2 className="text-sm font-bold text-fire-400 border-b border-dark-600 pb-1 mb-2">设计参数</h2>
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          <div><span className="text-gray-500">游戏类型:</span> <span className="text-gray-200">{input.gameType}</span></div>
          <div><span className="text-gray-500">生成对象:</span> <span className="text-gray-200">{input.entityType}</span></div>
          <div><span className="text-gray-500">控制方式:</span> <span className="text-gray-200">{input.controlType}</span></div>
          <div><span className="text-gray-500">战斗视角:</span> <span className="text-gray-200">{input.combatView}</span></div>
          <div><span className="text-gray-500">设计目标:</span> <span className="text-gray-200">{input.designGoal}</span></div>
          <div><span className="text-gray-500">复杂度:</span> <span className="text-gray-200">{input.complexity}</span></div>
          <div><span className="text-gray-500">阵营:</span> <span className="text-gray-200">{input.faction || '未指定'}</span></div>
          <div><span className="text-gray-500">体型 / 威胁:</span> <span className="text-gray-200">{input.sizeLevel}</span></div>
          <div><span className="text-gray-500">资源系统:</span> <span className="text-gray-200">{input.resourceType}</span></div>
          <div><span className="text-gray-500">技能组织:</span> <span className="text-gray-200">{input.skillStyle}</span></div>
          <div><span className="text-gray-500">主题:</span> <span className="text-gray-200">{input.theme}</span></div>
          <div><span className="text-gray-500">战斗风格:</span> <span className="text-gray-200">{input.combatStyles.join('、')}</span></div>
        </div>
      </section>

      {/* 技能设计 */}
      {unitProfile && (
        <section>
          <h2 className="text-sm font-bold text-fire-400 border-b border-dark-600 pb-1 mb-2">结构化单位方案</h2>
          <p className="text-[11px] text-gray-300 mb-2">{unitProfile.designSummary}</p>
          {unitProfile.phases.length > 0 && (
            <div className="space-y-1.5 mb-2">
              {unitProfile.phases.map(phase => (
                <div key={`${phase.name}-${phase.trigger}`} className="bg-dark-700 rounded p-2 border border-dark-600 text-[11px]">
                  <span className="text-fire-400 font-medium">{phase.name}</span>
                  <span className="text-gray-500"> / {phase.trigger}</span>
                  <div className="text-gray-300">{phase.behavior}</div>
                  <div className="text-gold-400">弱点: {phase.weakPoint}</div>
                </div>
              ))}
            </div>
          )}
          <div className="text-[10px] text-gray-400">
            弱点: {unitProfile.weakPoints.join('、') || '暂无'} | 反制: {unitProfile.counterplay.join('、') || '暂无'}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-sm font-bold text-fire-400 border-b border-dark-600 pb-1 mb-2">{labels.skills}</h2>
        <div className="space-y-2">
          {skills.map((s, i) => (
            <div key={i} className="bg-dark-700 rounded p-2 border border-dark-600">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-fire-600/20 text-fire-400">{s.type}</span>
                <span className="text-xs font-medium text-gray-200">{s.name}</span>
              </div>
              <p className="text-[11px] text-gray-400 mb-1">{s.description}</p>
              <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-gray-500">
                <span>机制: {s.mechanic}</span>
                <span>CD: {s.cooldown}</span>
                <span>消耗: {s.cost}</span>
                <span>数值: {s.values}</span>
              </div>
              <p className="text-[10px] text-fire-300/70 mt-1">视觉: {s.visualDescription}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 生图提示词 */}
      <section>
        <h2 className="text-sm font-bold text-fire-400 border-b border-dark-600 pb-1 mb-2">生图提示词</h2>
        <div className="bg-dark-700 rounded p-2 text-[11px] text-gray-400 leading-relaxed max-h-[200px] overflow-y-auto scrollbar-thin whitespace-pre-wrap">
          {imagePrompt}
        </div>
        <p className="text-[10px] text-gray-600 mt-1">共 {imagePrompt.length} 字符</p>
      </section>
    </div>
  )
}
