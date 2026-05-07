import { UnitProfile } from '../types'

interface Props {
  profile: UnitProfile
}

function Chips({ items }: { items: string[] }) {
  if (items.length === 0) return <span className="text-[10px] text-gray-600">暂无</span>
  return (
    <div className="flex flex-wrap gap-1">
      {items.map(item => (
        <span key={item} className="px-1.5 py-0.5 rounded bg-dark-800 border border-dark-600 text-[10px] text-gray-400">
          {item}
        </span>
      ))}
    </div>
  )
}

export default function UnitProfilePanel({ profile }: Props) {
  return (
    <div className="bg-dark-700 rounded-lg pixel-border p-3.5 space-y-3">
      <div>
        <h3 className="pixel-text text-gold-400 mb-1.5 text-xs">▣ 结构化单位方案</h3>
        <p className="text-xs text-gray-300 leading-relaxed">{profile.designSummary}</p>
        <p className="text-[10px] text-gray-600 mt-1">{profile.combatRole}</p>
      </div>

      {profile.phases.length > 0 && (
        <div>
          <div className="text-[10px] text-gray-500 mb-1">阶段机制</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
            {profile.phases.map(phase => (
              <div key={`${phase.name}-${phase.trigger}`} className="bg-dark-800 rounded border border-dark-600 px-2 py-1.5">
                <div className="text-xs text-fire-400 font-medium">{phase.name}</div>
                <div className="text-[10px] text-gray-500">触发: {phase.trigger}</div>
                <div className="text-[11px] text-gray-300 mt-0.5">{phase.behavior}</div>
                <div className="text-[10px] text-gold-400 mt-0.5">弱点: {phase.weakPoint}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {profile.behaviorLoop.length > 0 && (
        <div>
          <div className="text-[10px] text-gray-500 mb-1">行为循环 / AI 节奏</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
            {profile.behaviorLoop.slice(0, 4).map(step => (
              <div key={`${step.name}-${step.trigger}`} className="bg-dark-800 rounded border border-dark-600 px-2 py-1.5">
                <div className="text-xs text-fire-400 font-medium">{step.name}</div>
                <div className="text-[10px] text-gray-500">触发: {step.trigger}</div>
                <div className="text-[11px] text-gray-300 mt-0.5">{step.action}</div>
                <div className="text-[10px] text-gold-400 mt-0.5">反制: {step.counterplay}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <div>
          <div className="text-[10px] text-gray-500 mb-1">弱点 / 破绽</div>
          <Chips items={profile.weakPoints} />
        </div>
        <div>
          <div className="text-[10px] text-gray-500 mb-1">反制方式</div>
          <Chips items={profile.counterplay} />
        </div>
        <div>
          <div className="text-[10px] text-gray-500 mb-1">AI 规则</div>
          <Chips items={profile.aiRules} />
        </div>
        {(profile.dialogueHooks.length > 0 || profile.summonRules.length > 0 || profile.lootOrRewards.length > 0) && (
          <div>
            <div className="text-[10px] text-gray-500 mb-1">附加规则</div>
            <Chips items={[...profile.dialogueHooks, ...profile.summonRules, ...profile.lootOrRewards]} />
          </div>
        )}
      </div>
    </div>
  )
}
