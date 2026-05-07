import { useState } from 'react'
import { SkillInfo } from '../types'

interface Props {
  skill: SkillInfo
  index: number
  defaultExpanded?: boolean
  editMode?: boolean
  onSkillChange?: (field: keyof SkillInfo, value: string) => void
}

const TYPE_COLORS: Record<string, string> = {
  '被动技能': 'bg-purple-600',
  '技能 1': 'bg-fire-600',
  '技能 2': 'bg-blue-600',
  '技能 3': 'bg-green-600',
  '终极技能': 'bg-blood-600',
}

const TYPE_LABELS: Record<string, string> = {
  '被动技能': 'P',
  '技能 1': 'S1',
  '技能 2': 'S2',
  '技能 3': 'S3',
  '终极技能': 'R',
}

export default function SkillCard({ skill, index, defaultExpanded = false, editMode = false, onSkillChange }: Props) {
  const [expanded, setExpanded] = useState(defaultExpanded)
  const [copiedVisual, setCopiedVisual] = useState(false)
  const [copiedJson, setCopiedJson] = useState(false)

  const handleCopyVisual = async () => {
    await navigator.clipboard.writeText(skill.visualDescription)
    setCopiedVisual(true)
    setTimeout(() => setCopiedVisual(false), 2000)
  }

  const handleCopyJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(skill, null, 2))
    setCopiedJson(true)
    setTimeout(() => setCopiedJson(false), 2000)
  }

  const handleChange = (field: keyof SkillInfo, value: string) => {
    onSkillChange?.(field, value)
  }

  return (
    <div className="bg-dark-700 rounded-lg pixel-border slide-in overflow-hidden" style={{ animationDelay: `${index * 0.1}s` }}>
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-2.5 flex items-start gap-2 text-left hover:bg-dark-600/30 transition-colors"
      >
        <div className={`w-7 h-7 rounded ${TYPE_COLORS[skill.type] || 'bg-fire-600'} flex items-center justify-center flex-shrink-0`}>
          <span className="text-white text-[8px] font-bold">{TYPE_LABELS[skill.type] || `S${index}`}</span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            {editMode ? (
              <input
                value={skill.name}
                onChange={e => handleChange('name', e.target.value)}
                onClick={e => e.stopPropagation()}
                className="bg-dark-800 border border-dark-600 rounded px-1.5 py-0.5 text-xs text-fire-400 font-bold w-full focus:outline-none focus:border-fire-500"
              />
            ) : (
              <h4 className="font-bold text-fire-400 text-xs truncate">{skill.name}</h4>
            )}
            <span className={`px-1.5 py-0.5 rounded text-[9px] text-white flex-shrink-0 ${TYPE_COLORS[skill.type] || 'bg-fire-600'}`}>
              {skill.type}
            </span>
          </div>
          {editMode ? (
            <textarea
              value={skill.description}
              onChange={e => handleChange('description', e.target.value)}
              onClick={e => e.stopPropagation()}
              rows={2}
              className="w-full bg-dark-800 border border-dark-600 rounded px-1.5 py-1 text-[11px] text-gray-400 resize-none focus:outline-none focus:border-fire-500"
            />
          ) : (
            <p className="text-gray-400 text-[11px] leading-relaxed line-clamp-1">{skill.description}</p>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0 text-[10px] text-gray-500">
          {skill.cooldown !== '无' && <span>CD {skill.cooldown}</span>}
          {skill.cost !== '无' && <span>{skill.cost}</span>}
          <span className={`transform transition-transform ${expanded ? 'rotate-180' : ''}`}>▼</span>
        </div>
      </button>

      {/* Details */}
      {expanded && (
        <div className="px-2.5 pb-2.5 space-y-2 border-t border-dark-600">
          <div className="pt-2 grid grid-cols-2 gap-1.5 text-[11px]">
            <div className="bg-dark-800 rounded px-2 py-1.5">
              <span className="text-gray-500">机制:</span>{' '}
              {editMode ? (
                <input
                  value={skill.mechanic}
                  onChange={e => handleChange('mechanic', e.target.value)}
                  className="bg-transparent text-gray-300 w-full focus:outline-none"
                />
              ) : (
                <span className="text-gray-300">{skill.mechanic}</span>
              )}
            </div>
            <div className="bg-dark-800 rounded px-2 py-1.5">
              <span className="text-gray-500">冷却:</span>{' '}
              {editMode ? (
                <input
                  value={skill.cooldown}
                  onChange={e => handleChange('cooldown', e.target.value)}
                  className="bg-transparent text-fire-400 w-16 focus:outline-none"
                />
              ) : (
                <span className="text-fire-400 font-medium">{skill.cooldown}</span>
              )}
            </div>
            <div className="bg-dark-800 rounded px-2 py-1.5">
              <span className="text-gray-500">消耗:</span>{' '}
              {editMode ? (
                <input
                  value={skill.cost}
                  onChange={e => handleChange('cost', e.target.value)}
                  className="bg-transparent text-blue-400 w-16 focus:outline-none"
                />
              ) : (
                <span className="text-blue-400">{skill.cost}</span>
              )}
            </div>
            <div className="bg-dark-800 rounded px-2 py-1.5">
              <span className="text-gray-500">数值:</span>{' '}
              {editMode ? (
                <input
                  value={skill.values}
                  onChange={e => handleChange('values', e.target.value)}
                  className="bg-transparent text-gold-400 text-[10px] w-full focus:outline-none"
                />
              ) : (
                <span className="text-gold-400 text-[10px]">{skill.values}</span>
              )}
            </div>
          </div>

          <div className="bg-dark-800 rounded p-2 border border-dark-600">
            <span className="text-[10px] text-gray-500 block mb-1">🎨 像素风视觉描述</span>
            {editMode ? (
              <textarea
                value={skill.visualDescription}
                onChange={e => handleChange('visualDescription', e.target.value)}
                rows={3}
                className="w-full bg-transparent text-[11px] text-fire-300 leading-relaxed resize-none focus:outline-none"
              />
            ) : (
              <p className="text-[11px] text-fire-300 leading-relaxed">{skill.visualDescription}</p>
            )}
          </div>

          {!editMode && (
            <div className="flex gap-1.5">
              <button
                onClick={handleCopyVisual}
                className={`px-2 py-1 rounded text-[10px] transition-all ${
                  copiedVisual ? 'bg-green-600 text-white' : 'bg-dark-600 text-gray-400 hover:text-fire-400 border border-dark-600 hover:border-fire-500'
                }`}
              >
                {copiedVisual ? '✓ 已复制' : '📋 复制视觉描述'}
              </button>
              <button
                onClick={handleCopyJson}
                className={`px-2 py-1 rounded text-[10px] transition-all ${
                  copiedJson ? 'bg-green-600 text-white' : 'bg-dark-600 text-gray-400 hover:text-fire-400 border border-dark-600 hover:border-fire-500'
                }`}
              >
                {copiedJson ? '✓ 已复制' : '💾 复制 JSON'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
